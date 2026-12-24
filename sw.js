const prefix="tree-shell:"+self.registration.scope+":", version=prefix+"3e1d0ae4f358531e", files=["index.html","assets/browser-CPxApzGj.js","assets/index-Cv0QJZkJ.css","assets/index-Dp4mJNAQ.js","wasm/vision_wasm_internal.js","wasm/vision_wasm_module_internal.js"];
const url = path => new URL(path, self.registration.scope).href;
const shell = files.map(url);
self.oninstall = e => e.waitUntil(caches.open(version).then(c => c.addAll(shell)));
self.onactivate = e => e.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  }
  await self.clients.claim();
})());
self.onfetch = e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const key = [url('./'),url('index.html')].includes(u.origin + u.pathname)
    ? url('index.html') : req.url;
  const large = ['wasm/', 'models/'].some(dir => key.startsWith(url(dir)));
  if (!large && !shell.includes(key)) return;
  e.respondWith((async () => {
    const cache = await caches.open(version);
    const hit = await cache.match(key);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.status === 200) await cache.put(key,res.clone()).catch(()=>{});
    return res;
  })());
};
