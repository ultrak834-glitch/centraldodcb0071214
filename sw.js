const C="central-9cb72e1ddbbe",A=["./","index.html","manifest.webmanifest","icones/192.png","icones/512.png","icones/maskable-512.png","icones/180.png","sync.js","sync-config.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
const nav=r.mode==="navigate",k=nav?"index.html":r;
e.respondWith(caches.open(C).then(c=>c.match(k,{ignoreSearch:true}).then(h=>{const n=fetch(r).then(x=>{if(x.ok&&!nav)c.put(r,x.clone());return x}).catch(()=>h);return h||n})))});
