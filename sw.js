/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v218";
const FILES = ["./","index.html","data.js?v=218","visuals.js?v=218","glossary.js?v=218","terms.js?v=218","terms2.js?v=218","terms3.js?v=218","terms4.js?v=218","terms5.js?v=218","terms6.js?v=218","dbterms.js?v=218","easy.js?v=218","usage.js?v=218","lessons2.js?v=218","guide.js?v=218","questions.js?v=218","distinguish.js?v=218","distinguish2.js?v=218","distinguish3.js?v=218","distinguish4.js?v=218","distinguish5.js?v=218","distinguish6.js?v=218","distinguish7.js?v=218","distinguish8.js?v=218","distinguish9.js?v=218","distinguish10.js?v=218","distinguish11.js?v=218","distinguish12.js?v=218","diffix.js?v=218","qtypes.js?v=218","qtypes2.js?v=218","qtypes3.js?v=218","whynotes.js?v=218","balance.js?v=218","app.js?v=218","extras.js?v=218","learn.js?v=218","layout.js?v=218","reference.js?v=218","polish.js?v=218","learn2.js?v=218","polish2.js?v=218","motivation.js?v=218","beginner.js?v=218","firststeps.js?v=218","simplify.js?v=218","custom.js?v=218","features.js?v=218","features2.js?v=218","game2.js?v=218","body.js?v=218","summary.js?v=218","understand.js?v=218","origin.js?v=218","qtypes4.js?v=218","play.js?v=218","formula.js?v=218","roadmap.js?v=218","patterns.js?v=218","calcbook.js?v=218","gamerank.js?v=218","juice.js?v=218","jump.js?v=218","motion.js?v=218","motion2.js?v=218","motion3.js?v=218","motion4.js?v=218","motion5.js?v=218","motion6.js?v=218","motion7.js?v=218","qpolish.js?v=218","rank.js?v=218","explain.js?v=218","termextra.js?v=218","termjump.js?v=218","menugroups.js?v=218", "newbie.js?v=218", "ipguide.js?v=218", "qmore.js?v=218", "sync.js?v=218", "misses.js?v=218", "altsol.js?v=218", "treefig.js?v=218", "figexplain.js?v=218","calcplus.js?v=218","readplus.js?v=218","readplus2.js?v=218","readplus3.js?v=218","readplus4.js?v=218","readplus5.js?v=218","readplus6.js?v=218","readplus7.js?v=218","readplus8.js?v=218","readplus9.js?v=218","readplus10.js?v=218","readplus11.js?v=218","readplus12.js?v=218","readplus13.js?v=218","readplus14.js?v=218","hashtable.js?v=218","whyplus.js?v=218","calctips.js?v=218","math.js?v=218","guidesplit.js?v=218", "yomi.js?v=218", "qrcode.js?v=218","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

