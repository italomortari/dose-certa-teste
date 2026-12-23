const CACHE_NAME = 'dose-certa-v1.2.1';
const APP_SHELL = ["./qr121.js?v=1.2.1", "./care.js?v=1.2.1", "./panel.js?v=1.2.1", "./", "./account.css?v=1.2.1", "./account.js?v=1.2.1", "./config.js?v=1.2.1", "./dose-v21-192.png", "./dose-v21-512.png", "./dose-v21-adaptativo.png", "./feed.css?v=1.2.1", "./feed.js?v=1.2.1", "./index.html", "./journey.css?v=1.2.1", "./journey.js?v=1.2.1", "./king.css?v=1.2.1", "./manifest.webmanifest", "./poppins-latin-400-normal.woff2", "./poppins-latin-500-normal.woff2", "./poppins-latin-600-normal.woff2", "./poppins-latin-700-normal.woff2", "./poppins-latin-800-normal.woff2", "./por.traineddata.gz", "./profissionais.json", "./tesseract-core-lstm.wasm.js", "./tesseract.min.js", "./tracking.css", "./tracking.js?v=1.2.1", "./ui.css", "./update.css", "./update.js?v=1.2.1", "./v21-king-poses.webp", "./v21-king.webp", "./v21-logo-dose-certa.svg", "./worker.min.js", "./capa-v21.png"];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key=>(key.startsWith('dose-certa-v22')||key==='dose-certa-v1.2.0'||/^dose-certa-v1[.]1[.][0-5]$/.test(key)||key==='dose-certa-v1.0.5'||key==='dose-certa-v1.0.4'||key==='dose-certa-v1.0.3'||key==='dose-certa-v1.0.2'||key==='dose-certa-v1.0.1'||key==='dose-certa-v1.0') && key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const req=event.request;
  if(!req.url.startsWith(self.registration.scope)||req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try {
      const response=await fetch(req);
      if(response.ok && !new URL(req.url).searchParams.has('code')) await cache.put(req,response.clone());
      return response;
    } catch(e) {
      const cached=await cache.match(req);
      if(cached)return cached;
      if(req.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
      return Response.error();
    }
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const inScope=list.find(c=>c.url.startsWith(self.registration.scope));
    if(event.notification.tag==='dose-certa-social'){
     if(!inScope)return clients.openWindow('./index.html#social112')
     inScope.postMessage({kind:'social112'})
    }
    return inScope?inScope.focus():clients.openWindow('./index.html');
  }));
});self.addEventListener('push',event=>{
 let kind;try{kind=event.data?.json()?.kind}catch{}
 const news=kind==='news',social=kind==='social'
 event.waitUntil(self.registration.showNotification('Dose Certa',{
  body:social?'Novas interações na comunidade. Confira o sino do Feed.':news?'Novo comunicado. Abra Perfil → Comunicados.':'Você tem um lembrete. Abra o app para conferir seu planejamento.',
  tag:social?'dose-certa-social':news?'dose-certa-news':'dose-certa-reminder',icon:'./dose-v21-192.png',badge:'./dose-v21-192.png'
 }))
});
