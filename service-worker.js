const CACHE_NAME = 'dose-certa-v1.2.9-f129';
const APP_SHELL = ["./areas13.css?v=1.2.9-a13", "./areas13.js?v=1.2.9-a13", "./release12.css?v=1.2.9-b12", "./profile129.js?v=1.2.9-a13", "./profile129.css?v=1.2.9-p11", "./central89.js?v=1.2.9-c9", "./central89.css?v=1.2.9-c9", "./minha-dose.js?v=1.2.9-m7", "./minha-dose.css?v=1.2.9-m7", "./diario129.js?v=1.2.9-m7", "./king-hd0.webp", "./king-hd1.webp", "./king-hd2.webp", "./king-hd3.webp", "./inicio129.css?v=1.2.9-d4", "./inicio129.js?v=1.2.9-p11", "./rotina128.js?v=1.2.9-c9", "./hub123.js?v=1.2.9-p11", "./hub123.css?v=1.2.9", "./qr121.js?v=1.2.9", "./care.js?v=1.2.9-a13", "./panel.js?v=1.2.9-f129", "./account.css?v=1.2.9-r6", "./account.js?v=1.2.9-qa135", "./config.js?v=1.2.9", "./dose-v21-192.png", "./dose-v21-512.png", "./dose-v21-adaptativo.png", "./feed.css?v=1.2.9-perf13", "./feed.js?v=1.2.9-f129", "./index.html", "./journey.css?v=1.2.9", "./journey.js?v=1.2.9-d4", "./king.css?v=1.2.9", "./manifest.webmanifest", "./poppins-latin-400-normal.woff2", "./poppins-latin-500-normal.woff2", "./poppins-latin-600-normal.woff2", "./poppins-latin-700-normal.woff2", "./poppins-latin-800-normal.woff2", "./profissionais.json", "./tesseract.min.js", "./tracking.css", "./tracking.js?v=1.2.9-m7", "./ui.css", "./update.css", "./update.js?v=1.2.9-perf13", "./v21-king-poses.webp", "./v21-king.webp", "./v21-logo-dose-certa.svg"];
const OCR13 = ["./por.traineddata.gz", "./tesseract-core-lstm.wasm.js", "./worker.min.js"];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(async cache => {
  await cache.addAll(APP_SHELL)
  // Keep OCR available offline for existing installations without downloading it again.
  const previous=(await caches.keys()).filter(k=>k.startsWith('dose-certa-v')&&k!==CACHE_NAME).pop()
  if(previous)try{
    const old=await caches.open(previous)
    for(const path of OCR13){
      const response=await old.match(path)
      if(response?.ok)await cache.put(path,response)
    }
  }catch{}
}).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key=>(key.startsWith('dose-certa-v22')||key==='dose-certa-v1.2.0'||key==='dose-certa-v1.2.1'||key==='dose-certa-v1.2.9-qa135'||key==='dose-certa-v1.2.9-perf13'||key==='dose-certa-v1.2.9-a13'||key==='dose-certa-v1.2.9-b12'||key==='dose-certa-v1.2.9-p11'||key==='dose-certa-v1.2.9-c9'||key==='dose-certa-v1.2.9-m7'||key==='dose-certa-v1.2.9-r6'||key==='dose-certa-v1.2.9-f5'||key==='dose-certa-v1.2.9-d4'||key==='dose-certa-v1.2.9'||key==='dose-certa-v1.2.8b'||key==='dose-certa-v1.2.8'||key==='dose-certa-v1.2.6'||key==='dose-certa-v1.2.5'||key==='dose-certa-v1.2.4'||key==='dose-certa-v1.2.3'||key==='dose-certa-v1.2.2'||/^dose-certa-v1[.]1[.][0-5]$/.test(key)||key==='dose-certa-v1.0.5'||key==='dose-certa-v1.0.4'||key==='dose-certa-v1.0.3'||key==='dose-certa-v1.0.2'||key==='dose-certa-v1.0.1'||key==='dose-certa-v1.0') && key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const req=event.request;
  if(!req.url.startsWith(self.registration.scope)||req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const asset=[...APP_SHELL,...OCR13].some(p=>new URL(p,self.registration.scope).href===req.url)
    if(req.mode!=='navigate'&&asset){
      const match=await cache.match(req);if(match)return match
    }
    try {
      const response=await fetch(req);
      if(response.ok && asset)try{await cache.put(req,response.clone())}catch{}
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
    if(event.notification.tag==='dose-certa-news'){
     if(!inScope)return clients.openWindow('./index.html#avisos128')
     inScope.postMessage({kind:'avisos128'})
    }
    if(event.notification.tag==='dose-certa-care'){
     if(!inScope)return clients.openWindow('./index.html#care89')
     inScope.postMessage({kind:'care89'})
    }
    if(event.notification.tag==='dose-certa-social'){
     if(!inScope)return clients.openWindow('./index.html#social89')
     inScope.postMessage({kind:'social89'})
    }
    if(event.notification.tag==='dose-certa-reminder'){
     if(!inScope)return clients.openWindow('./index.html#agenda89')
     inScope.postMessage({kind:'agenda89'})
    }
    return inScope?inScope.focus():clients.openWindow('./index.html');
  }));
});self.addEventListener('push',event=>{
 let kind;try{kind=event.data?.json()?.kind}catch{}
 const care=kind==='care122',news=kind==='news',social=kind==='social'||kind==='follow'
 event.waitUntil(self.registration.showNotification('Dose Certa',{
  body:'Há uma atualização no Dose Certa. Abra o app para conferir.',renotify:false,
  tag:care?'dose-certa-care':social?'dose-certa-social':news?'dose-certa-news':'dose-certa-reminder',icon:'./dose-v21-192.png',badge:'./dose-v21-192.png'
 }))
});
