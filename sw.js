/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v69";
const FILES = ["./","index.html","data.js?v=69","visuals.js?v=69","glossary.js?v=69","terms.js?v=69","terms2.js?v=69","terms3.js?v=69","dbterms.js?v=69","easy.js?v=69","usage.js?v=69","lessons2.js?v=69","guide.js?v=69","questions.js?v=69","distinguish.js?v=69","qtypes.js?v=69","qtypes2.js?v=69","whynotes.js?v=69","balance.js?v=69","app.js?v=69","extras.js?v=69","learn.js?v=69","layout.js?v=69","reference.js?v=69","polish.js?v=69","learn2.js?v=69","polish2.js?v=69","motivation.js?v=69","beginner.js?v=69","firststeps.js?v=69","simplify.js?v=69","motion.js?v=69","motion2.js?v=69","motion3.js?v=69","motion4.js?v=69","motion5.js?v=69","motion6.js?v=69","motion7.js?v=69","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

