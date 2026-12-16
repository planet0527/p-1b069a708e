/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v162";
const FILES = ["./","index.html","data.js?v=162","visuals.js?v=162","glossary.js?v=162","terms.js?v=162","terms2.js?v=162","terms3.js?v=162","terms4.js?v=162","terms5.js?v=162","terms6.js?v=162","dbterms.js?v=162","easy.js?v=162","usage.js?v=162","lessons2.js?v=162","guide.js?v=162","questions.js?v=162","distinguish.js?v=162","qtypes.js?v=162","qtypes2.js?v=162","qtypes3.js?v=162","whynotes.js?v=162","balance.js?v=162","app.js?v=162","extras.js?v=162","learn.js?v=162","layout.js?v=162","reference.js?v=162","polish.js?v=162","learn2.js?v=162","polish2.js?v=162","motivation.js?v=162","beginner.js?v=162","firststeps.js?v=162","simplify.js?v=162","custom.js?v=162","features.js?v=162","features2.js?v=162","game2.js?v=162","body.js?v=162","summary.js?v=162","understand.js?v=162","origin.js?v=162","qtypes4.js?v=162","play.js?v=162","formula.js?v=162","roadmap.js?v=162","patterns.js?v=162","calcbook.js?v=162","gamerank.js?v=162","juice.js?v=162","jump.js?v=162","motion.js?v=162","motion2.js?v=162","motion3.js?v=162","motion4.js?v=162","motion5.js?v=162","motion6.js?v=162","motion7.js?v=162","qpolish.js?v=162","rank.js?v=162","explain.js?v=162","termjump.js?v=162","menugroups.js?v=162", "newbie.js?v=162", "ipguide.js?v=162", "qmore.js?v=162", "sync.js?v=162", "misses.js?v=162", "yomi.js?v=162", "qrcode.js?v=162","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

