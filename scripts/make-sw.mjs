// Writes a small service worker that keeps the finished build available offline.
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
const root = 'dist', files = [];
const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(relative(root, p).split('\\').join('/')); });
walk(root);
const list = files.filter(f => f !== 'sw.js' && !f.endsWith('.map') && !f.startsWith('voice/'));
const v = createHash('sha1').update(list.map(f => f + readFileSync(join(root, f)).length).join()).update(readFileSync(join(root, 'index.html'))).digest('hex').slice(0, 10);
writeFileSync(join(root, 'sw.js'), `const O={ignoreVary:true,ignoreSearch:true},V='humanity-${v}',F=${JSON.stringify(['./', ...list])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('humanity-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.url.includes('/voice/'))return;
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('./',O)));return;}
e.respondWith(caches.match(r,O).then(h=>h||fetch(r)));});`);
console.log('service worker: ' + list.length + ' files, ' + v);
