const C='adhan-iqama-v1',F=['./','index.html','manifest.json','icon.png','audio.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('adhan-iqama-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    // الصفحة: من الشبكة إذا متوفرة خلال 3 ثوانٍ، وإلا من النسخة المحفوظة
    e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('index.html');
      const net=fetch(r).then(x=>{if(x.ok)c.put('index.html',x.clone());return x});
      if(!old)return net;
      return Promise.race([net.then(x=>x.ok?x:old),new Promise(s=>setTimeout(()=>s(old),3000))]).catch(()=>old)})());
    return}
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)));
});
