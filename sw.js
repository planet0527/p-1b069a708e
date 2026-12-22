/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v237";
const FILES = ["./","index.html","data.js?v=237","visuals.js?v=237","glossary.js?v=237","terms.js?v=237","terms2.js?v=237","terms3.js?v=237","terms4.js?v=237","terms5.js?v=237","terms6.js?v=237","dbterms.js?v=237","easy.js?v=237","usage.js?v=237","lessons2.js?v=237","guide.js?v=237","questions.js?v=237","distinguish.js?v=237","distinguish2.js?v=237","distinguish3.js?v=237","distinguish4.js?v=237","distinguish5.js?v=237","distinguish6.js?v=237","distinguish7.js?v=237","distinguish8.js?v=237","distinguish9.js?v=237","distinguish10.js?v=237","distinguish11.js?v=237","distinguish12.js?v=237","distinguish13.js?v=237","distinguish14.js?v=237","distinguish15.js?v=237","distinguish16.js?v=237","termsgame.js?v=237","diffix.js?v=237","qtypes.js?v=237","qtypes2.js?v=237","qtypes3.js?v=237","whynotes.js?v=237","balance.js?v=237","app.js?v=237","extras.js?v=237","learn.js?v=237","layout.js?v=237","reference.js?v=237","polish.js?v=237","learn2.js?v=237","polish2.js?v=237","motivation.js?v=237","beginner.js?v=237","firststeps.js?v=237","simplify.js?v=237","custom.js?v=237","features.js?v=237","features2.js?v=237","game2.js?v=237","body.js?v=237","summary.js?v=237","understand.js?v=237","origin.js?v=237","whygame.js?v=237","qtypes4.js?v=237", "qtypes6.js?v=237","play.js?v=237","formula.js?v=237","roadmap.js?v=237","patterns.js?v=237","calcbook.js?v=237","gamerank.js?v=237","juice.js?v=237","jump.js?v=237","motion.js?v=237","motion2.js?v=237","motion3.js?v=237","motion4.js?v=237","motion5.js?v=237","motion6.js?v=237","motion7.js?v=237","qpolish.js?v=237","rank.js?v=237","explain.js?v=237","termextra.js?v=237","termjump.js?v=237","menugroups.js?v=237", "newbie.js?v=237", "ipguide.js?v=237", "qmore.js?v=237", "sync.js?v=237", "misses.js?v=237", "altsol.js?v=237", "treefig.js?v=237", "figexplain.js?v=237","calcplus.js?v=237","readplus.js?v=237","readplus2.js?v=237","readplus3.js?v=237","readplus4.js?v=237","readplus5.js?v=237","readplus6.js?v=237","readplus7.js?v=237","readplus8.js?v=237","readplus9.js?v=237","readplus10.js?v=237","readplus11.js?v=237","readplus12.js?v=237","readplus13.js?v=237","readplus14.js?v=237","cbgame.js?v=237","hashtable.js?v=237","whyplus.js?v=237","calctips.js?v=237","math.js?v=237", "mathplus.js?v=237", "mathplus2.js?v=237","guidesplit.js?v=237", "acrwords.js?v=237", "yomi.js?v=237", "compare.js?v=237", "qguide.js?v=237", "mathbook.js?v=237", "balance2.js?v=237", "qrcode.js?v=237","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

