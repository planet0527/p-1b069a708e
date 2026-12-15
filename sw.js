/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v157";
const FILES = ["./","index.html","data.js?v=157","visuals.js?v=157","glossary.js?v=157","terms.js?v=157","terms2.js?v=157","terms3.js?v=157","terms4.js?v=157","terms5.js?v=157","terms6.js?v=157","dbterms.js?v=157","easy.js?v=157","usage.js?v=157","lessons2.js?v=157","guide.js?v=157","questions.js?v=157","distinguish.js?v=157","qtypes.js?v=157","qtypes2.js?v=157","qtypes3.js?v=157","whynotes.js?v=157","balance.js?v=157","app.js?v=157","extras.js?v=157","learn.js?v=157","layout.js?v=157","reference.js?v=157","polish.js?v=157","learn2.js?v=157","polish2.js?v=157","motivation.js?v=157","beginner.js?v=157","firststeps.js?v=157","simplify.js?v=157","custom.js?v=157","features.js?v=157","features2.js?v=157","game2.js?v=157","body.js?v=157","summary.js?v=157","understand.js?v=157","origin.js?v=157","qtypes4.js?v=157","play.js?v=157","formula.js?v=157","roadmap.js?v=157","patterns.js?v=157","calcbook.js?v=157","gamerank.js?v=157","juice.js?v=157","jump.js?v=157","motion.js?v=157","motion2.js?v=157","motion3.js?v=157","motion4.js?v=157","motion5.js?v=157","motion6.js?v=157","motion7.js?v=157","qpolish.js?v=157","rank.js?v=157","explain.js?v=157","termjump.js?v=157","menugroups.js?v=157", "newbie.js?v=157","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

