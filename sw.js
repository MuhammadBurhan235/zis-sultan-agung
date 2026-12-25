/* Service worker: membuat website bisa dipasang dan dibuka tanpa internet.
   Data zakat tidak disimpan di sini; itu diurus oleh Firestore. */
const CACHE='zis-v3';
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
const INTI=['./','app.js?v=3','firebase-config.js','manifest.json','icon-192.png'];
const LUAR=['app','firestore','auth'].map(x=>SDK+'firebase-'+x+'.js');

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(INTI.map(u=>new Request(u,{cache:'reload'})));
  await Promise.allSettled(LUAR.map(u=>c.add(new Request(u,{mode:'cors',credentials:'omit'}))));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('zis-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim()})()));

/* File website: ambil yang terbaru dulu, pakai simpanan kalau internet mati atau lambat. */
async function baruDulu(e,kunci){
  const c=await caches.open(CACHE);
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(kunci,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  const lama=await c.match(kunci);
  if(!lama)return net;
  return Promise.race([net.then(r=>r.ok?r:lama).catch(()=>lama),new Promise(s=>setTimeout(()=>s(lama),5000))])}
/* Firebase SDK dan huruf: versinya tetap, jadi pakai simpanan dulu. */
async function simpananDulu(e){
  const c=await caches.open(CACHE),lama=await c.match(e.request.url);if(lama)return lama;
  const r=await fetch(e.request);if(r.ok)await c.put(e.request.url,r.clone());return r}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),dasar=new URL(self.registration.scope);
  if(u.origin===dasar.origin&&u.pathname.startsWith(dasar.pathname))
    e.respondWith(baruDulu(e,e.request.mode==='navigate'?dasar.href:e.request.url));
  else if(e.request.url.startsWith(SDK)||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')
    e.respondWith(simpananDulu(e))});
