/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v182";
const FILES = ["./","index.html","data.js?v=182","visuals.js?v=182","glossary.js?v=182","terms.js?v=182","terms2.js?v=182","terms3.js?v=182","terms4.js?v=182","terms5.js?v=182","terms6.js?v=182","dbterms.js?v=182","easy.js?v=182","usage.js?v=182","lessons2.js?v=182","guide.js?v=182","questions.js?v=182","distinguish.js?v=182","qtypes.js?v=182","qtypes2.js?v=182","qtypes3.js?v=182","whynotes.js?v=182","balance.js?v=182","app.js?v=182","extras.js?v=182","learn.js?v=182","layout.js?v=182","reference.js?v=182","polish.js?v=182","learn2.js?v=182","polish2.js?v=182","motivation.js?v=182","beginner.js?v=182","firststeps.js?v=182","simplify.js?v=182","custom.js?v=182","features.js?v=182","features2.js?v=182","game2.js?v=182","body.js?v=182","summary.js?v=182","understand.js?v=182","origin.js?v=182","qtypes4.js?v=182","play.js?v=182","formula.js?v=182","roadmap.js?v=182","patterns.js?v=182","calcbook.js?v=182","gamerank.js?v=182","juice.js?v=182","jump.js?v=182","motion.js?v=182","motion2.js?v=182","motion3.js?v=182","motion4.js?v=182","motion5.js?v=182","motion6.js?v=182","motion7.js?v=182","qpolish.js?v=182","rank.js?v=182","explain.js?v=182","termjump.js?v=182","menugroups.js?v=182", "newbie.js?v=182", "ipguide.js?v=182", "qmore.js?v=182", "sync.js?v=182", "misses.js?v=182", "altsol.js?v=182", "treefig.js?v=182", "figexplain.js?v=182","calcplus.js?v=182","readplus.js?v=182","readplus2.js?v=182","readplus3.js?v=182","readplus4.js?v=182","readplus5.js?v=182","readplus6.js?v=182","readplus7.js?v=182","readplus8.js?v=182","whyplus.js?v=182","calctips.js?v=182","math.js?v=182","guidesplit.js?v=182", "yomi.js?v=182", "qrcode.js?v=182","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

