/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v57";
const FILES = ["./","index.html","data.js?v=57","visuals.js?v=57","glossary.js?v=57","terms.js?v=57","terms2.js?v=57","terms3.js?v=57","dbterms.js?v=57","usage.js?v=57","lessons2.js?v=57","guide.js?v=57","questions.js?v=57","balance.js?v=57","app.js?v=57","extras.js?v=57","learn.js?v=57","layout.js?v=57","reference.js?v=57","polish.js?v=57","learn2.js?v=57","motion.js?v=57","motion2.js?v=57","motion3.js?v=57","motion4.js?v=57","motion5.js?v=57","motion6.js?v=57","motion7.js?v=57","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if(e.request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const navigation = e.request.mode === "navigate";
  const key = navigation ? scope.href : e.request;
  e.respondWith(fetch(e.request).then(response => {
    if(response.ok){
      const copy = response.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(key);
    return response || Response.error();
  }));
});

