/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v173";
const FILES = ["./","index.html","data.js?v=173","visuals.js?v=173","glossary.js?v=173","terms.js?v=173","terms2.js?v=173","terms3.js?v=173","terms4.js?v=173","terms5.js?v=173","terms6.js?v=173","dbterms.js?v=173","easy.js?v=173","usage.js?v=173","lessons2.js?v=173","guide.js?v=173","questions.js?v=173","distinguish.js?v=173","qtypes.js?v=173","qtypes2.js?v=173","qtypes3.js?v=173","whynotes.js?v=173","balance.js?v=173","app.js?v=173","extras.js?v=173","learn.js?v=173","layout.js?v=173","reference.js?v=173","polish.js?v=173","learn2.js?v=173","polish2.js?v=173","motivation.js?v=173","beginner.js?v=173","firststeps.js?v=173","simplify.js?v=173","custom.js?v=173","features.js?v=173","features2.js?v=173","game2.js?v=173","body.js?v=173","summary.js?v=173","understand.js?v=173","origin.js?v=173","qtypes4.js?v=173","play.js?v=173","formula.js?v=173","roadmap.js?v=173","patterns.js?v=173","calcbook.js?v=173","gamerank.js?v=173","juice.js?v=173","jump.js?v=173","motion.js?v=173","motion2.js?v=173","motion3.js?v=173","motion4.js?v=173","motion5.js?v=173","motion6.js?v=173","motion7.js?v=173","qpolish.js?v=173","rank.js?v=173","explain.js?v=173","termjump.js?v=173","menugroups.js?v=173", "newbie.js?v=173", "ipguide.js?v=173", "qmore.js?v=173", "sync.js?v=173", "misses.js?v=173", "altsol.js?v=173", "treefig.js?v=173", "figexplain.js?v=173","calcplus.js?v=173","whyplus.js?v=173","calctips.js?v=173","math.js?v=173", "yomi.js?v=173", "qrcode.js?v=173","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

