/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v181";
const FILES = ["./","index.html","data.js?v=181","visuals.js?v=181","glossary.js?v=181","terms.js?v=181","terms2.js?v=181","terms3.js?v=181","terms4.js?v=181","terms5.js?v=181","terms6.js?v=181","dbterms.js?v=181","easy.js?v=181","usage.js?v=181","lessons2.js?v=181","guide.js?v=181","questions.js?v=181","distinguish.js?v=181","qtypes.js?v=181","qtypes2.js?v=181","qtypes3.js?v=181","whynotes.js?v=181","balance.js?v=181","app.js?v=181","extras.js?v=181","learn.js?v=181","layout.js?v=181","reference.js?v=181","polish.js?v=181","learn2.js?v=181","polish2.js?v=181","motivation.js?v=181","beginner.js?v=181","firststeps.js?v=181","simplify.js?v=181","custom.js?v=181","features.js?v=181","features2.js?v=181","game2.js?v=181","body.js?v=181","summary.js?v=181","understand.js?v=181","origin.js?v=181","qtypes4.js?v=181","play.js?v=181","formula.js?v=181","roadmap.js?v=181","patterns.js?v=181","calcbook.js?v=181","gamerank.js?v=181","juice.js?v=181","jump.js?v=181","motion.js?v=181","motion2.js?v=181","motion3.js?v=181","motion4.js?v=181","motion5.js?v=181","motion6.js?v=181","motion7.js?v=181","qpolish.js?v=181","rank.js?v=181","explain.js?v=181","termjump.js?v=181","menugroups.js?v=181", "newbie.js?v=181", "ipguide.js?v=181", "qmore.js?v=181", "sync.js?v=181", "misses.js?v=181", "altsol.js?v=181", "treefig.js?v=181", "figexplain.js?v=181","calcplus.js?v=181","readplus.js?v=181","readplus2.js?v=181","readplus3.js?v=181","readplus4.js?v=181","readplus5.js?v=181","readplus6.js?v=181","readplus7.js?v=181","whyplus.js?v=181","calctips.js?v=181","math.js?v=181","guidesplit.js?v=181", "yomi.js?v=181", "qrcode.js?v=181","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

