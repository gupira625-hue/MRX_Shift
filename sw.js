const CACHE="mrx-shift-v19";
const FILES=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./icon.svg","./docs/USER_GUIDE_DRAFT.md","./docs/TERMS_OF_SERVICE_DRAFT.md","./docs/PRIVACY_POLICY_DRAFT.md","./docs/REFUND_POLICY_DRAFT.md"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES)})()));
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 const appAsset=url.origin===self.location.origin&&(url.pathname.endsWith("/index.html")||url.pathname.endsWith("/app.js")||url.pathname.endsWith("/styles.css")||url.pathname.endsWith("/sw.js")||url.pathname.endsWith("/MRX_Shift/"));
 if(appAsset){
  event.respondWith((async()=>{try{const response=await fetch(event.request,{cache:"no-store"});if(response.ok){const cache=await caches.open(CACHE);await cache.put(event.request,response.clone())}return response}catch(error){return (await caches.match(event.request))||(await caches.match("./index.html"))}})());
  return;
 }
 event.respondWith((async()=>{const cached=await caches.match(event.request);if(cached)return cached;try{return await fetch(event.request)}catch(error){return await caches.match("./index.html")}})());
});