const C='lib-v2';
const ASSETS=['./','./index.html','./manifest.json','./books.json','./icon-192.png','./icon-512.png','./pdf.min.js','./pdf.worker.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// الكروت (books.json) وصفحة التطبيق: الشبكة الأول، والكاش بس لو مفيش نت.
// كده أي كارت جديد يتكتب على السيرفر يوصل للموبايل من غير ما نعمل نشر جديد.
// باقي الملفات (الأيقونات، pdf.js) من الكاش عشان تفتح بسرعة وبدون نت.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url);
  const fresh = u.pathname.endsWith('/books.json') || u.pathname.endsWith('/index.html')
    || e.request.mode==='navigate' || u.pathname.endsWith('/maktabti/');
  if(fresh){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(res=>{
      const cp=res.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return res;
    }).catch(()=>caches.match(e.request).then(r=> r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request).then(res=>{
    const cp=res.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return res;
  })));
});
