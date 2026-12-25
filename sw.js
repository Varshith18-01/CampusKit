'use strict';
const CACHE='campuskit-shell-v0.4.0';
const ASSETS=['./','./index.html','./style.css','./core.js','./app.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('campuskit-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL('./',self.location.href).pathname))return;
 // Only handle the application shell; never cache external pages or arbitrary requests.
 const allowed=ASSETS.map(path=>new URL(path,self.location.href).pathname);
 if(!allowed.includes(url.pathname))return;
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}
  return response;
 }).catch(async()=>{const cached=await caches.match(event.request,{ignoreSearch:true});return cached||(event.request.mode==='navigate'?await caches.match('./index.html'):null)||Response.error()}));
});
