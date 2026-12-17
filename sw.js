/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v176";
const FILES = ["./","index.html","data.js?v=176","visuals.js?v=176","glossary.js?v=176","terms.js?v=176","terms2.js?v=176","terms3.js?v=176","terms4.js?v=176","terms5.js?v=176","terms6.js?v=176","dbterms.js?v=176","easy.js?v=176","usage.js?v=176","lessons2.js?v=176","guide.js?v=176","questions.js?v=176","distinguish.js?v=176","qtypes.js?v=176","qtypes2.js?v=176","qtypes3.js?v=176","whynotes.js?v=176","balance.js?v=176","app.js?v=176","extras.js?v=176","learn.js?v=176","layout.js?v=176","reference.js?v=176","polish.js?v=176","learn2.js?v=176","polish2.js?v=176","motivation.js?v=176","beginner.js?v=176","firststeps.js?v=176","simplify.js?v=176","custom.js?v=176","features.js?v=176","features2.js?v=176","game2.js?v=176","body.js?v=176","summary.js?v=176","understand.js?v=176","origin.js?v=176","qtypes4.js?v=176","play.js?v=176","formula.js?v=176","roadmap.js?v=176","patterns.js?v=176","calcbook.js?v=176","gamerank.js?v=176","juice.js?v=176","jump.js?v=176","motion.js?v=176","motion2.js?v=176","motion3.js?v=176","motion4.js?v=176","motion5.js?v=176","motion6.js?v=176","motion7.js?v=176","qpolish.js?v=176","rank.js?v=176","explain.js?v=176","termjump.js?v=176","menugroups.js?v=176", "newbie.js?v=176", "ipguide.js?v=176", "qmore.js?v=176", "sync.js?v=176", "misses.js?v=176", "altsol.js?v=176", "treefig.js?v=176", "figexplain.js?v=176","calcplus.js?v=176","readplus.js?v=176","readplus2.js?v=176","whyplus.js?v=176","calctips.js?v=176","math.js?v=176","guidesplit.js?v=176", "yomi.js?v=176", "qrcode.js?v=176","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

