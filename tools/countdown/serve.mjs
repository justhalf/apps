// Local preview only. Serve exactly the public files under the manifest ID.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {generate} from './release.mjs';

const root = new URL('../../countdown/', import.meta.url);
const read = p => readFileSync(new URL(p, root));
export const path = JSON.parse(read('manifest.webmanifest')).id;
if (!/^\/(?:[\w-]+\/)+$/.test(path)) throw Error('Choose a manifest id such as /my-tool/');
const mime = {html:'text/html', css:'text/css', js:'text/javascript', mjs:'text/javascript',
  webmanifest:'application/manifest+json', svg:'image/svg+xml', png:'image/png',
  json:'application/json', webp:'image/webp', mp3:'audio/mpeg', jpg:'image/jpeg', woff2:'font/woff2'};
export function preview() {
  const files = new Set([...generate().files, 'sw.js', 'precache.js', 'preview.png']);
  return createServer((req, res) => {
    const route = req.url.split('?')[0];
    if (route === '/' || route === path.slice(0, -1)) return res.writeHead(302, {Location:path}).end();
    const file = route === path ? 'index.html' : route.slice(path.length);
    if (!route.startsWith(path) || !files.has(file)) return res.writeHead(404).end();
    try {
      const content = read(file);
      res.writeHead(200, {'Content-Type':mime[file.split('.').pop()] || 'application/octet-stream',
        'Cache-Control':'no-cache'}).end(content);
    } catch { res.writeHead(404).end(); }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 8080);
  if (generate().worker !== read('precache.js').toString())
    console.warn('Offline files are stale. Run node tools/countdown/release.mjs after your edits.');
  preview().listen(port, '127.0.0.1', () => console.log('Open http://127.0.0.1:' + port + path));
}
