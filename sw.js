const CACHE='zombie-bridge-v1.2.0';
const ASSETS=['./','./index.html','./game.js?v=1.2.0','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zombie-bridge-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url),root=new URL(self.registration.scope);
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 const isNav=e.request.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===root.pathname+'index.html');
 const asset=ASSETS.find(p=>new URL(p,root).href===url.href);
 if(!isNav&&!asset)return;
 e.respondWith(caches.open(CACHE).then(async c=>{const saved=await c.match(isNav?'./index.html':asset);if(saved)return saved;return fetch(e.request)}));
});