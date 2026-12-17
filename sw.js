/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v174";
const FILES = ["./","index.html","data.js?v=174","visuals.js?v=174","glossary.js?v=174","terms.js?v=174","terms2.js?v=174","terms3.js?v=174","terms4.js?v=174","terms5.js?v=174","terms6.js?v=174","dbterms.js?v=174","easy.js?v=174","usage.js?v=174","lessons2.js?v=174","guide.js?v=174","questions.js?v=174","distinguish.js?v=174","qtypes.js?v=174","qtypes2.js?v=174","qtypes3.js?v=174","whynotes.js?v=174","balance.js?v=174","app.js?v=174","extras.js?v=174","learn.js?v=174","layout.js?v=174","reference.js?v=174","polish.js?v=174","learn2.js?v=174","polish2.js?v=174","motivation.js?v=174","beginner.js?v=174","firststeps.js?v=174","simplify.js?v=174","custom.js?v=174","features.js?v=174","features2.js?v=174","game2.js?v=174","body.js?v=174","summary.js?v=174","understand.js?v=174","origin.js?v=174","qtypes4.js?v=174","play.js?v=174","formula.js?v=174","roadmap.js?v=174","patterns.js?v=174","calcbook.js?v=174","gamerank.js?v=174","juice.js?v=174","jump.js?v=174","motion.js?v=174","motion2.js?v=174","motion3.js?v=174","motion4.js?v=174","motion5.js?v=174","motion6.js?v=174","motion7.js?v=174","qpolish.js?v=174","rank.js?v=174","explain.js?v=174","termjump.js?v=174","menugroups.js?v=174", "newbie.js?v=174", "ipguide.js?v=174", "qmore.js?v=174", "sync.js?v=174", "misses.js?v=174", "altsol.js?v=174", "treefig.js?v=174", "figexplain.js?v=174","calcplus.js?v=174","whyplus.js?v=174","calctips.js?v=174","math.js?v=174","guidesplit.js?v=174", "yomi.js?v=174", "qrcode.js?v=174","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

