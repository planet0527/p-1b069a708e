/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v180";
const FILES = ["./","index.html","data.js?v=180","visuals.js?v=180","glossary.js?v=180","terms.js?v=180","terms2.js?v=180","terms3.js?v=180","terms4.js?v=180","terms5.js?v=180","terms6.js?v=180","dbterms.js?v=180","easy.js?v=180","usage.js?v=180","lessons2.js?v=180","guide.js?v=180","questions.js?v=180","distinguish.js?v=180","qtypes.js?v=180","qtypes2.js?v=180","qtypes3.js?v=180","whynotes.js?v=180","balance.js?v=180","app.js?v=180","extras.js?v=180","learn.js?v=180","layout.js?v=180","reference.js?v=180","polish.js?v=180","learn2.js?v=180","polish2.js?v=180","motivation.js?v=180","beginner.js?v=180","firststeps.js?v=180","simplify.js?v=180","custom.js?v=180","features.js?v=180","features2.js?v=180","game2.js?v=180","body.js?v=180","summary.js?v=180","understand.js?v=180","origin.js?v=180","qtypes4.js?v=180","play.js?v=180","formula.js?v=180","roadmap.js?v=180","patterns.js?v=180","calcbook.js?v=180","gamerank.js?v=180","juice.js?v=180","jump.js?v=180","motion.js?v=180","motion2.js?v=180","motion3.js?v=180","motion4.js?v=180","motion5.js?v=180","motion6.js?v=180","motion7.js?v=180","qpolish.js?v=180","rank.js?v=180","explain.js?v=180","termjump.js?v=180","menugroups.js?v=180", "newbie.js?v=180", "ipguide.js?v=180", "qmore.js?v=180", "sync.js?v=180", "misses.js?v=180", "altsol.js?v=180", "treefig.js?v=180", "figexplain.js?v=180","calcplus.js?v=180","readplus.js?v=180","readplus2.js?v=180","readplus3.js?v=180","readplus4.js?v=180","readplus5.js?v=180","readplus6.js?v=180","whyplus.js?v=180","calctips.js?v=180","math.js?v=180","guidesplit.js?v=180", "yomi.js?v=180", "qrcode.js?v=180","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

