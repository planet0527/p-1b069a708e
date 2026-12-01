/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v66";
const FILES = ["./","index.html","data.js?v=66","visuals.js?v=66","glossary.js?v=66","terms.js?v=66","terms2.js?v=66","terms3.js?v=66","dbterms.js?v=66","usage.js?v=66","lessons2.js?v=66","guide.js?v=66","questions.js?v=66","distinguish.js?v=66","qtypes.js?v=66","qtypes2.js?v=66","whynotes.js?v=66","balance.js?v=66","app.js?v=66","extras.js?v=66","learn.js?v=66","layout.js?v=66","reference.js?v=66","polish.js?v=66","learn2.js?v=66","polish2.js?v=66","motivation.js?v=66","beginner.js?v=66","motion.js?v=66","motion2.js?v=66","motion3.js?v=66","motion4.js?v=66","motion5.js?v=66","motion6.js?v=66","motion7.js?v=66","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

