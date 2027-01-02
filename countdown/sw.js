'use strict';
// Generated from the exact files in this directory. Never cache a different
// app's files, fall back to a different release or force a live tab to reload.
importScripts('./precache.js');
const scope = self.registration.scope;
const prefix = 'useful:' + scope + '|';
const release = prefix + VERSION + '-' + BUILD;
const asset = path => new URL(path, scope).href;
const files = new Map(Object.entries(SHELL).map(([path, sri]) => [asset(path), sri]));
const request = url => new Request(url, {cache: 'reload', redirect: 'error', integrity: files.get(url)});

async function fill() {
  const cache = await caches.open(release);
  // addAll commits the batch atomically. Integrity also rejects stale HTTP 200s.
  await cache.addAll([...files.keys()].map(request));
}

async function verify() {
  try {
    const cache = await caches.open(release);
    const present = new Set((await cache.keys()).map(r => r.url));
    if ([...files.keys()].some(url => !present.has(url))) await fill();
    return true;
  } catch { return false; }
}

self.addEventListener('install', event => event.waitUntil(fill()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== release) await caches.delete(key);
  }
})()));

self.addEventListener('message', event => {
  if (event.data !== 'check' && event.data !== 'apply') return;
  event.waitUntil((async () => {
    const ready = await verify();
    event.ports[0]?.postMessage({ready, version: VERSION});
    if (ready && event.data === 'apply') await self.skipWaiting();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  url.search = url.hash = '';
  const key = url.href === scope ? asset('index.html') : url.href;
  if (!files.has(key)) return;
  event.respondWith((async () => {
    try {
      const response = await caches.match(key, {cacheName: release});
      if (response) return response;
    } catch {}
    return fetch(request(key));
  })());
});
