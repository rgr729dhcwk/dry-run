// newest copy when there is signal, the saved copy when there isn't
const C='dry-run-1',F=['./','status.json','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('voice-'))return;const key=e.request.mode==='navigate'?'./':e.request.url;
e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key),net=fetch(e.request.mode==='navigate'?new Request('./',{cache:'no-store'}):e.request,{cache:'no-store'}).then(r=>{if(r.ok)c.put(key,r.clone());return r});if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),5000))])})())});
