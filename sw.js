// Service worker ของระบบขายร้านชำ: เก็บหน้าแอป ไอคอน และไลบรารีสแกนบาร์โค้ดไว้ในเครื่อง ให้เปิดและขายได้แม้ไม่มีเน็ต
// ถ้าแก้รายการ CORE หรือกติกาแคช ให้เปลี่ยนเลขเวอร์ชัน V เพื่อให้เครื่องที่ติดตั้งแล้วอัปเดตตาม
const V='pos-v4';
const CORE=['./','./manifest.webmanifest','./html5-qrcode.min.js','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-192.png','./icons/maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-48.png'];
const WAIT_MS=3000; // เน็ตช้ากว่านี้ให้เปิดหน้าจากเครื่องก่อน (ร้านที่ไวไฟอ่อนจะไม่ต้องรอ)

self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const c=await caches.open(V);
  await c.add(new Request('./',{cache:'reload'})); // หน้าหลักต้องเก็บได้ ไม่งั้นติดตั้งไม่สำเร็จและลองใหม่ภายหลัง
  await Promise.all(CORE.slice(1).map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
 })());
 // ไม่ skipWaiting เอง: ให้หน้าแอปถามผู้ใช้ก่อนอัปเดต จะได้ไม่ตัดกลางบิลที่กำลังขาย
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V&&k.startsWith('pos-'))await caches.delete(k);
  if(self.registration.navigationPreload)await self.registration.navigationPreload.disable().catch(()=>{});
  await self.clients.claim();
 })());
});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});

const okRes=x=>x&&x.ok&&x.type==='basic';
async function page(e){
 const c=await caches.open(V);
 const cached=await c.match('./');
 const net=fetch(e.request).then(x=>{if(okRes(x)){c.put('./',x.clone());return x}return cached||x}).catch(()=>cached);
 e.waitUntil(net.catch(()=>{})); // ให้อัปเดตแคชต่อให้เสร็จแม้หมดเวลารอแล้ว
 if(!cached)return net.then(x=>x||Response.error());
 return Promise.race([net,new Promise(r=>setTimeout(()=>r(cached),WAIT_MS))]).then(x=>x||cached);
}
async function asset(e){
 const c=await caches.open(V);
 const hit=await c.match(e.request);
 const net=fetch(e.request).then(x=>{if(okRes(x))c.put(e.request,x.clone());return x}).catch(()=>null);
 if(hit){e.waitUntil(net);return hit}
 return (await net)||Response.error();
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin!==location.origin)return; // ซิงก์ (Supabase) และรูปภายนอกให้เบราว์เซอร์จัดการเอง
 if(r.mode==='navigate'){e.respondWith(page(e));return}
 e.respondWith(asset(e));
});
