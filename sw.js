/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v179";
const FILES = ["./","index.html","data.js?v=179","visuals.js?v=179","glossary.js?v=179","terms.js?v=179","terms2.js?v=179","terms3.js?v=179","terms4.js?v=179","terms5.js?v=179","terms6.js?v=179","dbterms.js?v=179","easy.js?v=179","usage.js?v=179","lessons2.js?v=179","guide.js?v=179","questions.js?v=179","distinguish.js?v=179","qtypes.js?v=179","qtypes2.js?v=179","qtypes3.js?v=179","whynotes.js?v=179","balance.js?v=179","app.js?v=179","extras.js?v=179","learn.js?v=179","layout.js?v=179","reference.js?v=179","polish.js?v=179","learn2.js?v=179","polish2.js?v=179","motivation.js?v=179","beginner.js?v=179","firststeps.js?v=179","simplify.js?v=179","custom.js?v=179","features.js?v=179","features2.js?v=179","game2.js?v=179","body.js?v=179","summary.js?v=179","understand.js?v=179","origin.js?v=179","qtypes4.js?v=179","play.js?v=179","formula.js?v=179","roadmap.js?v=179","patterns.js?v=179","calcbook.js?v=179","gamerank.js?v=179","juice.js?v=179","jump.js?v=179","motion.js?v=179","motion2.js?v=179","motion3.js?v=179","motion4.js?v=179","motion5.js?v=179","motion6.js?v=179","motion7.js?v=179","qpolish.js?v=179","rank.js?v=179","explain.js?v=179","termjump.js?v=179","menugroups.js?v=179", "newbie.js?v=179", "ipguide.js?v=179", "qmore.js?v=179", "sync.js?v=179", "misses.js?v=179", "altsol.js?v=179", "treefig.js?v=179", "figexplain.js?v=179","calcplus.js?v=179","readplus.js?v=179","readplus2.js?v=179","readplus3.js?v=179","readplus4.js?v=179","readplus5.js?v=179","whyplus.js?v=179","calctips.js?v=179","math.js?v=179","guidesplit.js?v=179", "yomi.js?v=179", "qrcode.js?v=179","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

