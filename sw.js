/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v161";
const FILES = ["./","index.html","data.js?v=161","visuals.js?v=161","glossary.js?v=161","terms.js?v=161","terms2.js?v=161","terms3.js?v=161","terms4.js?v=161","terms5.js?v=161","terms6.js?v=161","dbterms.js?v=161","easy.js?v=161","usage.js?v=161","lessons2.js?v=161","guide.js?v=161","questions.js?v=161","distinguish.js?v=161","qtypes.js?v=161","qtypes2.js?v=161","qtypes3.js?v=161","whynotes.js?v=161","balance.js?v=161","app.js?v=161","extras.js?v=161","learn.js?v=161","layout.js?v=161","reference.js?v=161","polish.js?v=161","learn2.js?v=161","polish2.js?v=161","motivation.js?v=161","beginner.js?v=161","firststeps.js?v=161","simplify.js?v=161","custom.js?v=161","features.js?v=161","features2.js?v=161","game2.js?v=161","body.js?v=161","summary.js?v=161","understand.js?v=161","origin.js?v=161","qtypes4.js?v=161","play.js?v=161","formula.js?v=161","roadmap.js?v=161","patterns.js?v=161","calcbook.js?v=161","gamerank.js?v=161","juice.js?v=161","jump.js?v=161","motion.js?v=161","motion2.js?v=161","motion3.js?v=161","motion4.js?v=161","motion5.js?v=161","motion6.js?v=161","motion7.js?v=161","qpolish.js?v=161","rank.js?v=161","explain.js?v=161","termjump.js?v=161","menugroups.js?v=161", "newbie.js?v=161", "ipguide.js?v=161", "qmore.js?v=161", "sync.js?v=161", "misses.js?v=161", "yomi.js?v=161", "qrcode.js?v=161","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

