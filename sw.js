/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v232";
const FILES = ["./","index.html","data.js?v=232","visuals.js?v=232","glossary.js?v=232","terms.js?v=232","terms2.js?v=232","terms3.js?v=232","terms4.js?v=232","terms5.js?v=232","terms6.js?v=232","dbterms.js?v=232","easy.js?v=232","usage.js?v=232","lessons2.js?v=232","guide.js?v=232","questions.js?v=232","distinguish.js?v=232","distinguish2.js?v=232","distinguish3.js?v=232","distinguish4.js?v=232","distinguish5.js?v=232","distinguish6.js?v=232","distinguish7.js?v=232","distinguish8.js?v=232","distinguish9.js?v=232","distinguish10.js?v=232","distinguish11.js?v=232","distinguish12.js?v=232","distinguish13.js?v=232","distinguish14.js?v=232","distinguish15.js?v=232","distinguish16.js?v=232","termsgame.js?v=232","diffix.js?v=232","qtypes.js?v=232","qtypes2.js?v=232","qtypes3.js?v=232","whynotes.js?v=232","balance.js?v=232","app.js?v=232","extras.js?v=232","learn.js?v=232","layout.js?v=232","reference.js?v=232","polish.js?v=232","learn2.js?v=232","polish2.js?v=232","motivation.js?v=232","beginner.js?v=232","firststeps.js?v=232","simplify.js?v=232","custom.js?v=232","features.js?v=232","features2.js?v=232","game2.js?v=232","body.js?v=232","summary.js?v=232","understand.js?v=232","origin.js?v=232","whygame.js?v=232","qtypes4.js?v=232", "qtypes6.js?v=232","play.js?v=232","formula.js?v=232","roadmap.js?v=232","patterns.js?v=232","calcbook.js?v=232","gamerank.js?v=232","juice.js?v=232","jump.js?v=232","motion.js?v=232","motion2.js?v=232","motion3.js?v=232","motion4.js?v=232","motion5.js?v=232","motion6.js?v=232","motion7.js?v=232","qpolish.js?v=232","rank.js?v=232","explain.js?v=232","termextra.js?v=232","termjump.js?v=232","menugroups.js?v=232", "newbie.js?v=232", "ipguide.js?v=232", "qmore.js?v=232", "sync.js?v=232", "misses.js?v=232", "altsol.js?v=232", "treefig.js?v=232", "figexplain.js?v=232","calcplus.js?v=232","readplus.js?v=232","readplus2.js?v=232","readplus3.js?v=232","readplus4.js?v=232","readplus5.js?v=232","readplus6.js?v=232","readplus7.js?v=232","readplus8.js?v=232","readplus9.js?v=232","readplus10.js?v=232","readplus11.js?v=232","readplus12.js?v=232","readplus13.js?v=232","readplus14.js?v=232","cbgame.js?v=232","hashtable.js?v=232","whyplus.js?v=232","calctips.js?v=232","math.js?v=232", "mathplus.js?v=232","guidesplit.js?v=232", "yomi.js?v=232", "compare.js?v=232", "qrcode.js?v=232","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

