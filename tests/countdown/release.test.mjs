import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate} from '../../tools/countdown/release.mjs';
import {once} from 'node:events';
import {preview, path} from '../../tools/countdown/serve.mjs';
const data = path => readFileSync(new URL('../../countdown/' + path, import.meta.url));
const html = data('index.html').toString();
const manifest = JSON.parse(data('manifest.webmanifest'));

test('the page version, worker version and every shipped byte agree', () => {
  assert.equal(data('precache.js').toString(), generate().worker, 'Run node tools/countdown/release.mjs');
  const next = generate('2.3.4');
  assert.match(next.index, /id="version">2\.3\.4</);
  assert.ok(next.worker.includes("const VERSION = '2.3.4'"));
  assert.throws(() => generate('1.2'));
});
test('one stable installation per path, ordinary system bars, no forced orientation', () => {
  assert.match(manifest.id, /^\/(?:[\w-]+\/)+$/);
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'any');
  assert.ok(html.includes('name="theme-color" content="' + manifest.theme_color + '"'));
  assert.ok(html.includes('viewport-fit=contain'));
  assert.ok(!html.includes('user-scalable=no'));
  assert.ok(html.includes('<title>' + manifest.name + '</title>'));
});

test('local preview serves exactly the install path, headers and bytes', async t => {
  const server = preview().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); server.closeAllConnections(); });
  const base = 'http://127.0.0.1:' + server.address().port;
  const start = await fetch(base);
  assert.equal(start.url, base + path);
  assert.equal(await start.text(), html);
  for (const file of [...generate().files, 'sw.js', 'precache.js']) {
    const r = await fetch(base + path + file + '?v=1');
    assert.equal(r.status, 200);
    if (file.endsWith('.js')) assert.match(r.headers.get('Content-Type'), /javascript/);
    if (file.endsWith('.webmanifest')) assert.match(r.headers.get('Content-Type'), /manifest\+json/);
    assert.deepEqual(Buffer.from(await r.arrayBuffer()), data(file));
  }
  assert.equal((await fetch(base + '/sw.js')).status, 404);
  assert.equal((await fetch(base + path + 'tools/release.mjs')).status, 404);
});
test('local HTML references and real PNG sizes including the maskable icon', () => {
  for (const [, file] of html.matchAll(/(?:src|href)="\.\/([^"?]+)/g)) assert.ok(data(file).length);
  for (const [size, purpose] of [[192, 'any'], [512, 'any'], [512, 'maskable']]) {
    const icon = manifest.icons.find(i => i.sizes === size + 'x' + size && (i.purpose || 'any') === purpose);
    assert.ok(icon);
    const png = data(icon.src);
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size]);
  }
});
