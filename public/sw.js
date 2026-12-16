// Retirement worker for the former root Technology Lab. No new offline cache.
// Keep this URL so browsers with the former /sw.js registration can update.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(name=>name.startsWith('hephzibah-engineering-systems-')).map(name=>caches.delete(name)));
 await self.clients.claim();
 await self.registration.unregister();
})()));
// No fetch handler: requests use the current deployed website, never old HTML.
