// Bump VERSION and the matching label in app.js for every release.
'use strict';
const VERSION = '1.0.10';
const scope = self.registration.scope;
const prefix = 'led-banner:' + scope + ':';
const release = prefix + VERSION + '-e2';
const asset = name => new URL(name, scope).href;
const paths = [
  'index.html','banner.css','display.js','app.js','manifest.webmanifest',
  'icons/16.png','icons/32.png','icons/48.png','icons/192.png','icons/512.png','icons/maskable.png',
  'icons/last.png','icons/favourite.png','icons/playlist.png'
].map(asset);
const home = paths[0];

async function fill() {
  const cache = await caches.open(release);
  // All or nothing. A failed download leaves the previous version usable.
  await cache.addAll(paths.map(url => new Request(url, {cache:'reload'})));
}
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== release) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('message', e => {
  // Only an explicit update from Settings activates a waiting worker early.
  if (e.data === 'apply') e.waitUntil(self.skipWaiting());
  if (e.data === 'check' && e.ports[0]) e.waitUntil((async () => {
    let ready = false;
    try {
      const cache = await caches.open(release);
      const keys = new Set((await cache.keys()).map(r => r.url));
      if (!paths.every(url => keys.has(url))) await fill();
      ready = true;
    } catch {}
    e.ports[0].postMessage({ready,version:VERSION});
  })());
});

// Process the Web Share Target POST on-device. The fragment survives the
// redirect without sending the sign text to the static host. app.js removes it.
async function receive(request) {
  const target = new URL(scope);
  try {
    const form = await request.formData();
    const read = key => typeof form.get(key) === 'string' ? form.get(key).trim() : '';
    const url = read('url');
    let text = read('text');
    if (url && !text.includes(url)) text += (text ? '\n' : '') + url;
    if (!text) text = read('title');
    target.hash = new URLSearchParams({shared:text.slice(0,2049)}).toString();
  } catch { target.hash = 'shared='; }
  return Response.redirect(target.href, 303);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.method === 'POST' && url.pathname === new URL('receive',scope).pathname) {
    e.respondWith(receive(req));
    return;
  }
  if (req.method !== 'GET') return;
  url.search = '';
  url.hash = '';
  // Every launcher action uses the same cached shell, including offline.
  const key = url.href === scope ? home : url.href;
  if (!paths.includes(key)) return;
  e.respondWith((async () => {
    try {
      const cached = await caches.match(key, {cacheName:release});
      if (cached) return cached;
    } catch {}
    return fetch(req);
  })());
});
