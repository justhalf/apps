// Execute the shipped worker in a VM. Mock Cache Storage and worker events,
// but use real loopback HTTP and Request integrity checks on the shipped bytes.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createContext, runInContext} from 'node:vm';
import {generate} from '../../tools/countdown/release.mjs';

const read = file => readFileSync(new URL('../../countdown/' + file, import.meta.url));
async function fixture(t) {
  let release = generate(), fault;
  const downloads = [];
  const server = createServer((req, res) => {
    const file = req.url.slice('/nested/demo/'.length);
    if (!/^[\w./-]+$/.test(file) || file.includes('..')) return res.writeHead(404).end();
    downloads.push(file);
    if (file === 'icons/512.png' && fault) {
      if (fault === 'drop') return res.destroy();
      if (fault === 'stale') return res.end('wrong bytes');
      if (fault === 'offline') return res.writeHead(503).end();
    }
    try { res.end(file === 'index.html' ? release.index : read(file)); }
    catch { res.writeHead(404).end(); }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  const scope = 'http://127.0.0.1:' + server.address().port + '/nested/demo/';
  const stores = new Map();
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async key => stores.delete(key),
    match: async (url, {cacheName}) => stores.get(cacheName)?.get(url),
    async open(key) {
      if (!stores.has(key)) stores.set(key, new Map());
      const store = stores.get(key);
      return {
        keys: async () => [...store.keys()].map(url => ({url})),
        async addAll(requests) {
          const batch = await Promise.all(requests.map(async req => {
            assert.equal(req.cache, 'reload');
            assert.equal(req.redirect, 'error');
            assert.match(req.integrity, /^sha256-/);
            const res = await fetch(req);
            if (!res.ok) throw Error('bad response');
            return [req.url, Buffer.from(await res.arrayBuffer())];
          }));
          for (const [url, data] of batch) store.set(url, data);
        }
      };
    }
  };

  function worker(next = generate()) {
    release = next;
    const events = {};
    const stats = {claims:0, skips:0};
    const self = {
      registration: {scope}, clients: {claim() { stats.claims++; }},
      skipWaiting() { stats.skips++; },
      addEventListener(name, fn) { events[name] = fn; }
    };
    const vm = createContext({self, caches, Request, URL, fetch,
      importScripts: path => { assert.equal(path, './precache.js'); runInContext(next.worker, vm); }});
    runInContext(read('sw.js').toString(), vm);
    function send(name, payload = {}) {
      let promise;
      const accept = p => { promise = p; };
      events[name]({...payload, waitUntil:accept, respondWith:accept});
      return promise;
    }
    return {
      stats, key:runInContext('release', vm), install:() => send('install'), activate:() => send('activate'),
      load: (path, init) => send('fetch', {request:new Request(new URL(path, scope), init)}),
      async ask(data) {
        let answer;
        await send('message', {data, ports:[{postMessage(msg) { answer = {...msg}; }}]});
        return answer;
      }
    };
  }
  return {worker, stores, scope, downloads, fail(reason) { fault = reason; }};
}

test('cold start uses the cached shell for the root, index and query variants only', async t => {
  const f = await fixture(t), w = f.worker();
  await w.install();
  assert.deepEqual(w.stats, {claims:0, skips:0});
  await w.activate();
  assert.equal(w.stats.claims, 1);
  assert.equal(f.stores.get(w.key).size, generate().count);
  const start = f.downloads.length;
  f.fail('offline');
  for (const path of ['./', 'index.html', './?launch=one', 'index.html?x=1']) {
    assert.deepEqual(await w.load(path), read('index.html'));
  }
  for (const file of ['icons/maskable.png', 'shell.js', 'manifest.webmanifest']) {
    assert.deepEqual(await w.load(file + '?v=1'), read(file));
  }
  for (const path of ['../', './other', '/other/app.js', 'https://example.org/app.js', 'sw.js']) {
    assert.equal(w.load(path), undefined);
  }
  assert.equal(w.load('./', {method:'POST'}), undefined);
  assert.equal(w.load('shell.js', {headers:{range:'bytes=0-1'}}), undefined);
  assert.equal(f.downloads.length, start);
  assert.deepEqual(await w.ask('check'), {ready:true, version:generate().version});
});

for (const failure of ['drop', 'offline', 'stale']) {
  test('failed upgrade preserves the active version (' + failure + ')', async t => {
    const f = await fixture(t), old = f.worker();
    await old.install();
    await old.activate();
    const next = f.worker(generate('4.5.6'));
    f.fail(failure);
    await assert.rejects(next.install());
    assert.equal(f.stores.get(next.key).size, 0);
    assert.deepEqual(await old.load('./'), read('index.html'));
    assert.equal((await old.ask('check')).ready, true);
    assert.equal((await next.ask('apply')).ready, false);
    assert.equal(next.stats.skips, 0);
  });
}

test('repair needs a complete, matching release and succeeds on retry', async t => {
  const f = await fixture(t), w = f.worker();
  await w.install();
  const cache = f.stores.get(w.key);
  assert.ok(cache.delete(f.scope + 'icons/512.png'));
  f.fail('offline');
  assert.equal((await w.ask('check')).ready, false);
  assert.deepEqual(await w.load('app.js'), read('app.js'));
  f.fail(null);
  assert.equal((await w.ask('check')).ready, true);
  assert.equal(cache.size, generate().count);
});

test('only explicit apply skips waiting. Activation cleans only this app and scope', async t => {
  const f = await fixture(t), old = f.worker();
  await old.install();
  const other = ['unrelated', 'useful:' + f.scope + 'child/|1', 'useful:' + f.scope.replace('demo/', 'demo2/') + '|1'];
  for (const name of other) f.stores.set(name, new Map());
  const next = f.worker(generate('4.5.6'));
  await next.install();
  assert.notEqual(old.key, next.key);
  assert.deepEqual(await next.ask('check'), {ready:true, version:'4.5.6'});
  assert.equal(next.stats.skips, 0);
  assert.deepEqual(await old.load('./'), read('index.html'));
  await next.ask('apply');
  assert.equal(next.stats.skips, 1);
  await next.activate();
  assert.equal(f.stores.has(old.key), false);
  assert.ok(other.every(k => f.stores.has(k)));
  assert.match((await next.load('./')).toString(), /id="version">4\.5\.6</);
});
