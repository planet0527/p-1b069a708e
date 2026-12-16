/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v159";
const FILES = ["./","index.html","data.js?v=159","visuals.js?v=159","glossary.js?v=159","terms.js?v=159","terms2.js?v=159","terms3.js?v=159","terms4.js?v=159","terms5.js?v=159","terms6.js?v=159","dbterms.js?v=159","easy.js?v=159","usage.js?v=159","lessons2.js?v=159","guide.js?v=159","questions.js?v=159","distinguish.js?v=159","qtypes.js?v=159","qtypes2.js?v=159","qtypes3.js?v=159","whynotes.js?v=159","balance.js?v=159","app.js?v=159","extras.js?v=159","learn.js?v=159","layout.js?v=159","reference.js?v=159","polish.js?v=159","learn2.js?v=159","polish2.js?v=159","motivation.js?v=159","beginner.js?v=159","firststeps.js?v=159","simplify.js?v=159","custom.js?v=159","features.js?v=159","features2.js?v=159","game2.js?v=159","body.js?v=159","summary.js?v=159","understand.js?v=159","origin.js?v=159","qtypes4.js?v=159","play.js?v=159","formula.js?v=159","roadmap.js?v=159","patterns.js?v=159","calcbook.js?v=159","gamerank.js?v=159","juice.js?v=159","jump.js?v=159","motion.js?v=159","motion2.js?v=159","motion3.js?v=159","motion4.js?v=159","motion5.js?v=159","motion6.js?v=159","motion7.js?v=159","qpolish.js?v=159","rank.js?v=159","explain.js?v=159","termjump.js?v=159","menugroups.js?v=159", "newbie.js?v=159", "ipguide.js?v=159", "qmore.js?v=159", "sync.js?v=159", "qrcode.js?v=159","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

