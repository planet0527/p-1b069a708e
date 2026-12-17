/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v175";
const FILES = ["./","index.html","data.js?v=175","visuals.js?v=175","glossary.js?v=175","terms.js?v=175","terms2.js?v=175","terms3.js?v=175","terms4.js?v=175","terms5.js?v=175","terms6.js?v=175","dbterms.js?v=175","easy.js?v=175","usage.js?v=175","lessons2.js?v=175","guide.js?v=175","questions.js?v=175","distinguish.js?v=175","qtypes.js?v=175","qtypes2.js?v=175","qtypes3.js?v=175","whynotes.js?v=175","balance.js?v=175","app.js?v=175","extras.js?v=175","learn.js?v=175","layout.js?v=175","reference.js?v=175","polish.js?v=175","learn2.js?v=175","polish2.js?v=175","motivation.js?v=175","beginner.js?v=175","firststeps.js?v=175","simplify.js?v=175","custom.js?v=175","features.js?v=175","features2.js?v=175","game2.js?v=175","body.js?v=175","summary.js?v=175","understand.js?v=175","origin.js?v=175","qtypes4.js?v=175","play.js?v=175","formula.js?v=175","roadmap.js?v=175","patterns.js?v=175","calcbook.js?v=175","gamerank.js?v=175","juice.js?v=175","jump.js?v=175","motion.js?v=175","motion2.js?v=175","motion3.js?v=175","motion4.js?v=175","motion5.js?v=175","motion6.js?v=175","motion7.js?v=175","qpolish.js?v=175","rank.js?v=175","explain.js?v=175","termjump.js?v=175","menugroups.js?v=175", "newbie.js?v=175", "ipguide.js?v=175", "qmore.js?v=175", "sync.js?v=175", "misses.js?v=175", "altsol.js?v=175", "treefig.js?v=175", "figexplain.js?v=175","calcplus.js?v=175","readplus.js?v=175","whyplus.js?v=175","calctips.js?v=175","math.js?v=175","guidesplit.js?v=175", "yomi.js?v=175", "qrcode.js?v=175","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

