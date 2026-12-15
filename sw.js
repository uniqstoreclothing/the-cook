// THE COOK service worker: offline app shell + cached fonts, libraries and AI models
const V='thecook-v7',SHELL=['./','index.html','css/app.css','js/app.js','js/engine.js','js/fx.js','js/templates.js','js/video.js','js/timeline.js','js/ai.js','js/templates2.js','js/templates3.js','js/refcopy.js','manifest.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='thecook-ext').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));return}
 if(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|huggingface\.co|hf\.co|cdn-lfs/.test(u.hostname)){e.respondWith(caches.open('thecook-ext').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}))}});
