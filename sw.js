/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v225";
const FILES = ["./","index.html","data.js?v=225","visuals.js?v=225","glossary.js?v=225","terms.js?v=225","terms2.js?v=225","terms3.js?v=225","terms4.js?v=225","terms5.js?v=225","terms6.js?v=225","dbterms.js?v=225","easy.js?v=225","usage.js?v=225","lessons2.js?v=225","guide.js?v=225","questions.js?v=225","distinguish.js?v=225","distinguish2.js?v=225","distinguish3.js?v=225","distinguish4.js?v=225","distinguish5.js?v=225","distinguish6.js?v=225","distinguish7.js?v=225","distinguish8.js?v=225","distinguish9.js?v=225","distinguish10.js?v=225","distinguish11.js?v=225","distinguish12.js?v=225","distinguish13.js?v=225","distinguish14.js?v=225","distinguish15.js?v=225","distinguish16.js?v=225","termsgame.js?v=225","diffix.js?v=225","qtypes.js?v=225","qtypes2.js?v=225","qtypes3.js?v=225","whynotes.js?v=225","balance.js?v=225","app.js?v=225","extras.js?v=225","learn.js?v=225","layout.js?v=225","reference.js?v=225","polish.js?v=225","learn2.js?v=225","polish2.js?v=225","motivation.js?v=225","beginner.js?v=225","firststeps.js?v=225","simplify.js?v=225","custom.js?v=225","features.js?v=225","features2.js?v=225","game2.js?v=225","body.js?v=225","summary.js?v=225","understand.js?v=225","origin.js?v=225","whygame.js?v=225","qtypes4.js?v=225","play.js?v=225","formula.js?v=225","roadmap.js?v=225","patterns.js?v=225","calcbook.js?v=225","gamerank.js?v=225","juice.js?v=225","jump.js?v=225","motion.js?v=225","motion2.js?v=225","motion3.js?v=225","motion4.js?v=225","motion5.js?v=225","motion6.js?v=225","motion7.js?v=225","qpolish.js?v=225","rank.js?v=225","explain.js?v=225","termextra.js?v=225","termjump.js?v=225","menugroups.js?v=225", "newbie.js?v=225", "ipguide.js?v=225", "qmore.js?v=225", "sync.js?v=225", "misses.js?v=225", "altsol.js?v=225", "treefig.js?v=225", "figexplain.js?v=225","calcplus.js?v=225","readplus.js?v=225","readplus2.js?v=225","readplus3.js?v=225","readplus4.js?v=225","readplus5.js?v=225","readplus6.js?v=225","readplus7.js?v=225","readplus8.js?v=225","readplus9.js?v=225","readplus10.js?v=225","readplus11.js?v=225","readplus12.js?v=225","readplus13.js?v=225","readplus14.js?v=225","cbgame.js?v=225","hashtable.js?v=225","whyplus.js?v=225","calctips.js?v=225","math.js?v=225","guidesplit.js?v=225", "yomi.js?v=225", "qrcode.js?v=225","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

