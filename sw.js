// Only the static game files go in this cache. Requests for photos never leave the browser.
const prefix = 'new-year-bunker@'+new URL(self.registration.scope).pathname+'@';
const version = prefix+'1';
const dir = self.registration.scope;
const launch = new URL('./',dir).href;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==self.location.origin||!u.href.startsWith(dir))return;
  const path=u.origin+u.pathname;
  const url=(req.mode==='navigate'&&(path===launch||path===dir+'index.html'))?launch:path;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    return (await cache.match(url,{ignoreVary:true})) || fetch(req);
  })());
});
