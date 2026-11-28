// Pişik və Dostları — offline + auto-update
// HTML: always try the network first (so every update on the server reaches phones), fall back to cache offline.
// Other files: serve from cache instantly and refresh the cache in the background.
const CACHE='pisik-cache';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url),same=url.origin===self.location.origin;
  if(req.mode==='navigate'||(same&&url.pathname.endsWith('.html'))){
    e.respondWith(Promise.race([fetch(req,{cache:'no-store'}),timeout(4000)]).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put('index.html',copy))}return res;
    }).catch(()=>caches.match('index.html')));
    return;
  }
  if(!same&&!url.hostname.includes('fonts.g'))return;
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}).catch(()=>hit);
    return hit||net;
  }));
});
