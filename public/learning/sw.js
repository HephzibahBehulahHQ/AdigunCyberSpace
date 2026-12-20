const CACHE='hephzibah-49bb8c5c90cded76';
const FILES=["./app.js", "./data.json", "./embed-bridge.js", "./guided-learning.js", "./icon-192.png", "./icon-512.png", "./icon.svg", "./index.html", "./manifest.webmanifest", "./native-entry-policy.js", "./network_lab.py", "./progress-ownership.js", "./python-engine.js", "./runtime/LICENSE-pyodide.txt", "./runtime/LICENSE-python.txt", "./runtime/SOURCE.txt", "./runtime/pyodide-lock.json", "./runtime/pyodide.asm.mjs", "./runtime/pyodide.asm.wasm", "./runtime/pyodide.mjs", "./runtime/python_stdlib.zip", "./scenario-worker.js", "./scenarios.py", "./start.html", "./start.js", "./style.css", "./workbench.css", "./workbench.js"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('hephzibah-')&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
});
