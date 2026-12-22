/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v236";
const FILES = ["./","index.html","data.js?v=236","visuals.js?v=236","glossary.js?v=236","terms.js?v=236","terms2.js?v=236","terms3.js?v=236","terms4.js?v=236","terms5.js?v=236","terms6.js?v=236","dbterms.js?v=236","easy.js?v=236","usage.js?v=236","lessons2.js?v=236","guide.js?v=236","questions.js?v=236","distinguish.js?v=236","distinguish2.js?v=236","distinguish3.js?v=236","distinguish4.js?v=236","distinguish5.js?v=236","distinguish6.js?v=236","distinguish7.js?v=236","distinguish8.js?v=236","distinguish9.js?v=236","distinguish10.js?v=236","distinguish11.js?v=236","distinguish12.js?v=236","distinguish13.js?v=236","distinguish14.js?v=236","distinguish15.js?v=236","distinguish16.js?v=236","termsgame.js?v=236","diffix.js?v=236","qtypes.js?v=236","qtypes2.js?v=236","qtypes3.js?v=236","whynotes.js?v=236","balance.js?v=236","app.js?v=236","extras.js?v=236","learn.js?v=236","layout.js?v=236","reference.js?v=236","polish.js?v=236","learn2.js?v=236","polish2.js?v=236","motivation.js?v=236","beginner.js?v=236","firststeps.js?v=236","simplify.js?v=236","custom.js?v=236","features.js?v=236","features2.js?v=236","game2.js?v=236","body.js?v=236","summary.js?v=236","understand.js?v=236","origin.js?v=236","whygame.js?v=236","qtypes4.js?v=236", "qtypes6.js?v=236","play.js?v=236","formula.js?v=236","roadmap.js?v=236","patterns.js?v=236","calcbook.js?v=236","gamerank.js?v=236","juice.js?v=236","jump.js?v=236","motion.js?v=236","motion2.js?v=236","motion3.js?v=236","motion4.js?v=236","motion5.js?v=236","motion6.js?v=236","motion7.js?v=236","qpolish.js?v=236","rank.js?v=236","explain.js?v=236","termextra.js?v=236","termjump.js?v=236","menugroups.js?v=236", "newbie.js?v=236", "ipguide.js?v=236", "qmore.js?v=236", "sync.js?v=236", "misses.js?v=236", "altsol.js?v=236", "treefig.js?v=236", "figexplain.js?v=236","calcplus.js?v=236","readplus.js?v=236","readplus2.js?v=236","readplus3.js?v=236","readplus4.js?v=236","readplus5.js?v=236","readplus6.js?v=236","readplus7.js?v=236","readplus8.js?v=236","readplus9.js?v=236","readplus10.js?v=236","readplus11.js?v=236","readplus12.js?v=236","readplus13.js?v=236","readplus14.js?v=236","cbgame.js?v=236","hashtable.js?v=236","whyplus.js?v=236","calctips.js?v=236","math.js?v=236", "mathplus.js?v=236", "mathplus2.js?v=236","guidesplit.js?v=236", "acrwords.js?v=236", "yomi.js?v=236", "compare.js?v=236", "qguide.js?v=236", "mathbook.js?v=236", "qrcode.js?v=236","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

