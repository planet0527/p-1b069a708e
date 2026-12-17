/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v184";
const FILES = ["./","index.html","data.js?v=184","visuals.js?v=184","glossary.js?v=184","terms.js?v=184","terms2.js?v=184","terms3.js?v=184","terms4.js?v=184","terms5.js?v=184","terms6.js?v=184","dbterms.js?v=184","easy.js?v=184","usage.js?v=184","lessons2.js?v=184","guide.js?v=184","questions.js?v=184","distinguish.js?v=184","qtypes.js?v=184","qtypes2.js?v=184","qtypes3.js?v=184","whynotes.js?v=184","balance.js?v=184","app.js?v=184","extras.js?v=184","learn.js?v=184","layout.js?v=184","reference.js?v=184","polish.js?v=184","learn2.js?v=184","polish2.js?v=184","motivation.js?v=184","beginner.js?v=184","firststeps.js?v=184","simplify.js?v=184","custom.js?v=184","features.js?v=184","features2.js?v=184","game2.js?v=184","body.js?v=184","summary.js?v=184","understand.js?v=184","origin.js?v=184","qtypes4.js?v=184","play.js?v=184","formula.js?v=184","roadmap.js?v=184","patterns.js?v=184","calcbook.js?v=184","gamerank.js?v=184","juice.js?v=184","jump.js?v=184","motion.js?v=184","motion2.js?v=184","motion3.js?v=184","motion4.js?v=184","motion5.js?v=184","motion6.js?v=184","motion7.js?v=184","qpolish.js?v=184","rank.js?v=184","explain.js?v=184","termjump.js?v=184","menugroups.js?v=184", "newbie.js?v=184", "ipguide.js?v=184", "qmore.js?v=184", "sync.js?v=184", "misses.js?v=184", "altsol.js?v=184", "treefig.js?v=184", "figexplain.js?v=184","calcplus.js?v=184","readplus.js?v=184","readplus2.js?v=184","readplus3.js?v=184","readplus4.js?v=184","readplus5.js?v=184","readplus6.js?v=184","readplus7.js?v=184","readplus8.js?v=184","readplus9.js?v=184","whyplus.js?v=184","calctips.js?v=184","math.js?v=184","guidesplit.js?v=184", "yomi.js?v=184", "qrcode.js?v=184","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

