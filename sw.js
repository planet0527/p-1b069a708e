/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v238";
const FILES = ["./","index.html","data.js?v=238","visuals.js?v=238","glossary.js?v=238","terms.js?v=238","terms2.js?v=238","terms3.js?v=238","terms4.js?v=238","terms5.js?v=238","terms6.js?v=238","dbterms.js?v=238","easy.js?v=238","usage.js?v=238","lessons2.js?v=238","guide.js?v=238","questions.js?v=238","distinguish.js?v=238","distinguish2.js?v=238","distinguish3.js?v=238","distinguish4.js?v=238","distinguish5.js?v=238","distinguish6.js?v=238","distinguish7.js?v=238","distinguish8.js?v=238","distinguish9.js?v=238","distinguish10.js?v=238","distinguish11.js?v=238","distinguish12.js?v=238","distinguish13.js?v=238","distinguish14.js?v=238","distinguish15.js?v=238","distinguish16.js?v=238","termsgame.js?v=238","diffix.js?v=238","qtypes.js?v=238","qtypes2.js?v=238","qtypes3.js?v=238","whynotes.js?v=238","balance.js?v=238","app.js?v=238","extras.js?v=238","learn.js?v=238","layout.js?v=238","reference.js?v=238","polish.js?v=238","learn2.js?v=238","polish2.js?v=238","motivation.js?v=238","beginner.js?v=238","firststeps.js?v=238","simplify.js?v=238","custom.js?v=238","features.js?v=238","features2.js?v=238","game2.js?v=238","body.js?v=238","summary.js?v=238","understand.js?v=238","origin.js?v=238","whygame.js?v=238","qtypes4.js?v=238", "qtypes6.js?v=238","play.js?v=238","formula.js?v=238","roadmap.js?v=238","patterns.js?v=238","calcbook.js?v=238","gamerank.js?v=238","juice.js?v=238","jump.js?v=238","motion.js?v=238","motion2.js?v=238","motion3.js?v=238","motion4.js?v=238","motion5.js?v=238","motion6.js?v=238","motion7.js?v=238","qpolish.js?v=238","rank.js?v=238","explain.js?v=238","termextra.js?v=238","termjump.js?v=238","menugroups.js?v=238", "newbie.js?v=238", "ipguide.js?v=238", "qmore.js?v=238", "sync.js?v=238", "misses.js?v=238", "altsol.js?v=238", "treefig.js?v=238", "figexplain.js?v=238","calcplus.js?v=238","readplus.js?v=238","readplus2.js?v=238","readplus3.js?v=238","readplus4.js?v=238","readplus5.js?v=238","readplus6.js?v=238","readplus7.js?v=238","readplus8.js?v=238","readplus9.js?v=238","readplus10.js?v=238","readplus11.js?v=238","readplus12.js?v=238","readplus13.js?v=238","readplus14.js?v=238","cbgame.js?v=238","hashtable.js?v=238","whyplus.js?v=238","calctips.js?v=238","math.js?v=238", "mathplus.js?v=238", "mathplus2.js?v=238","guidesplit.js?v=238", "acrwords.js?v=238", "yomi.js?v=238", "compare.js?v=238", "qguide.js?v=238", "mathbook.js?v=238", "balance2.js?v=238", "qrcode.js?v=238","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

