/* Noten Sport: haelt das Programm auf dem Geraet vor, damit es auch ohne Internet startet.
   Mit Internet wird immer zuerst die neueste Fassung geholt (max. 4 Sekunden), sonst die gespeicherte. */
const CACHE='noten-sport-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  const key=(r.mode==='navigate'||u.pathname.endsWith('/index.html'))?'./':r;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),4000);
      const res=await fetch(r.mode==='navigate'?new Request(u.origin+u.pathname,{cache:'no-store'}):r,{signal:ctl.signal,cache:'no-store'});
      clearTimeout(t);
      if(res.ok)await c.put(key,res.clone());
      return res;
    }catch(_){
      return (await c.match(key))||(await c.match('./'))||new Response('Noten Sport ist auf diesem Gerät noch nicht gespeichert. Bitte einmal mit Internet öffnen.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
