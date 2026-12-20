// เก็บแคชหน้าแอปและไลบรารีสแกนบาร์โค้ด ให้เปิดเร็วและใช้ออฟไลน์ได้
const C='pos-v1',LIB='./html5-qrcode.min.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll([LIB,'./'])).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.endsWith('/html5-qrcode.min.js')){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x})));return}
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put('./',y));return x}).catch(()=>caches.match('./')))}});
