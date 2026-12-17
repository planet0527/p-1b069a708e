/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v177";
const FILES = ["./","index.html","data.js?v=177","visuals.js?v=177","glossary.js?v=177","terms.js?v=177","terms2.js?v=177","terms3.js?v=177","terms4.js?v=177","terms5.js?v=177","terms6.js?v=177","dbterms.js?v=177","easy.js?v=177","usage.js?v=177","lessons2.js?v=177","guide.js?v=177","questions.js?v=177","distinguish.js?v=177","qtypes.js?v=177","qtypes2.js?v=177","qtypes3.js?v=177","whynotes.js?v=177","balance.js?v=177","app.js?v=177","extras.js?v=177","learn.js?v=177","layout.js?v=177","reference.js?v=177","polish.js?v=177","learn2.js?v=177","polish2.js?v=177","motivation.js?v=177","beginner.js?v=177","firststeps.js?v=177","simplify.js?v=177","custom.js?v=177","features.js?v=177","features2.js?v=177","game2.js?v=177","body.js?v=177","summary.js?v=177","understand.js?v=177","origin.js?v=177","qtypes4.js?v=177","play.js?v=177","formula.js?v=177","roadmap.js?v=177","patterns.js?v=177","calcbook.js?v=177","gamerank.js?v=177","juice.js?v=177","jump.js?v=177","motion.js?v=177","motion2.js?v=177","motion3.js?v=177","motion4.js?v=177","motion5.js?v=177","motion6.js?v=177","motion7.js?v=177","qpolish.js?v=177","rank.js?v=177","explain.js?v=177","termjump.js?v=177","menugroups.js?v=177", "newbie.js?v=177", "ipguide.js?v=177", "qmore.js?v=177", "sync.js?v=177", "misses.js?v=177", "altsol.js?v=177", "treefig.js?v=177", "figexplain.js?v=177","calcplus.js?v=177","readplus.js?v=177","readplus2.js?v=177","readplus3.js?v=177","whyplus.js?v=177","calctips.js?v=177","math.js?v=177","guidesplit.js?v=177", "yomi.js?v=177", "qrcode.js?v=177","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

