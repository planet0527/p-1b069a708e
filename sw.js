/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v234";
const FILES = ["./","index.html","data.js?v=234","visuals.js?v=234","glossary.js?v=234","terms.js?v=234","terms2.js?v=234","terms3.js?v=234","terms4.js?v=234","terms5.js?v=234","terms6.js?v=234","dbterms.js?v=234","easy.js?v=234","usage.js?v=234","lessons2.js?v=234","guide.js?v=234","questions.js?v=234","distinguish.js?v=234","distinguish2.js?v=234","distinguish3.js?v=234","distinguish4.js?v=234","distinguish5.js?v=234","distinguish6.js?v=234","distinguish7.js?v=234","distinguish8.js?v=234","distinguish9.js?v=234","distinguish10.js?v=234","distinguish11.js?v=234","distinguish12.js?v=234","distinguish13.js?v=234","distinguish14.js?v=234","distinguish15.js?v=234","distinguish16.js?v=234","termsgame.js?v=234","diffix.js?v=234","qtypes.js?v=234","qtypes2.js?v=234","qtypes3.js?v=234","whynotes.js?v=234","balance.js?v=234","app.js?v=234","extras.js?v=234","learn.js?v=234","layout.js?v=234","reference.js?v=234","polish.js?v=234","learn2.js?v=234","polish2.js?v=234","motivation.js?v=234","beginner.js?v=234","firststeps.js?v=234","simplify.js?v=234","custom.js?v=234","features.js?v=234","features2.js?v=234","game2.js?v=234","body.js?v=234","summary.js?v=234","understand.js?v=234","origin.js?v=234","whygame.js?v=234","qtypes4.js?v=234", "qtypes6.js?v=234","play.js?v=234","formula.js?v=234","roadmap.js?v=234","patterns.js?v=234","calcbook.js?v=234","gamerank.js?v=234","juice.js?v=234","jump.js?v=234","motion.js?v=234","motion2.js?v=234","motion3.js?v=234","motion4.js?v=234","motion5.js?v=234","motion6.js?v=234","motion7.js?v=234","qpolish.js?v=234","rank.js?v=234","explain.js?v=234","termextra.js?v=234","termjump.js?v=234","menugroups.js?v=234", "newbie.js?v=234", "ipguide.js?v=234", "qmore.js?v=234", "sync.js?v=234", "misses.js?v=234", "altsol.js?v=234", "treefig.js?v=234", "figexplain.js?v=234","calcplus.js?v=234","readplus.js?v=234","readplus2.js?v=234","readplus3.js?v=234","readplus4.js?v=234","readplus5.js?v=234","readplus6.js?v=234","readplus7.js?v=234","readplus8.js?v=234","readplus9.js?v=234","readplus10.js?v=234","readplus11.js?v=234","readplus12.js?v=234","readplus13.js?v=234","readplus14.js?v=234","cbgame.js?v=234","hashtable.js?v=234","whyplus.js?v=234","calctips.js?v=234","math.js?v=234", "mathplus.js?v=234", "mathplus2.js?v=234","guidesplit.js?v=234", "acrwords.js?v=234", "yomi.js?v=234", "compare.js?v=234", "qguide.js?v=234", "qrcode.js?v=234","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

