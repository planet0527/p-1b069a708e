/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v178";
const FILES = ["./","index.html","data.js?v=178","visuals.js?v=178","glossary.js?v=178","terms.js?v=178","terms2.js?v=178","terms3.js?v=178","terms4.js?v=178","terms5.js?v=178","terms6.js?v=178","dbterms.js?v=178","easy.js?v=178","usage.js?v=178","lessons2.js?v=178","guide.js?v=178","questions.js?v=178","distinguish.js?v=178","qtypes.js?v=178","qtypes2.js?v=178","qtypes3.js?v=178","whynotes.js?v=178","balance.js?v=178","app.js?v=178","extras.js?v=178","learn.js?v=178","layout.js?v=178","reference.js?v=178","polish.js?v=178","learn2.js?v=178","polish2.js?v=178","motivation.js?v=178","beginner.js?v=178","firststeps.js?v=178","simplify.js?v=178","custom.js?v=178","features.js?v=178","features2.js?v=178","game2.js?v=178","body.js?v=178","summary.js?v=178","understand.js?v=178","origin.js?v=178","qtypes4.js?v=178","play.js?v=178","formula.js?v=178","roadmap.js?v=178","patterns.js?v=178","calcbook.js?v=178","gamerank.js?v=178","juice.js?v=178","jump.js?v=178","motion.js?v=178","motion2.js?v=178","motion3.js?v=178","motion4.js?v=178","motion5.js?v=178","motion6.js?v=178","motion7.js?v=178","qpolish.js?v=178","rank.js?v=178","explain.js?v=178","termjump.js?v=178","menugroups.js?v=178", "newbie.js?v=178", "ipguide.js?v=178", "qmore.js?v=178", "sync.js?v=178", "misses.js?v=178", "altsol.js?v=178", "treefig.js?v=178", "figexplain.js?v=178","calcplus.js?v=178","readplus.js?v=178","readplus2.js?v=178","readplus3.js?v=178","readplus4.js?v=178","whyplus.js?v=178","calctips.js?v=178","math.js?v=178","guidesplit.js?v=178", "yomi.js?v=178", "qrcode.js?v=178","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

