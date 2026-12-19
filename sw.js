/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v229";
const FILES = ["./","index.html","data.js?v=229","visuals.js?v=229","glossary.js?v=229","terms.js?v=229","terms2.js?v=229","terms3.js?v=229","terms4.js?v=229","terms5.js?v=229","terms6.js?v=229","dbterms.js?v=229","easy.js?v=229","usage.js?v=229","lessons2.js?v=229","guide.js?v=229","questions.js?v=229","distinguish.js?v=229","distinguish2.js?v=229","distinguish3.js?v=229","distinguish4.js?v=229","distinguish5.js?v=229","distinguish6.js?v=229","distinguish7.js?v=229","distinguish8.js?v=229","distinguish9.js?v=229","distinguish10.js?v=229","distinguish11.js?v=229","distinguish12.js?v=229","distinguish13.js?v=229","distinguish14.js?v=229","distinguish15.js?v=229","distinguish16.js?v=229","termsgame.js?v=229","diffix.js?v=229","qtypes.js?v=229","qtypes2.js?v=229","qtypes3.js?v=229","whynotes.js?v=229","balance.js?v=229","app.js?v=229","extras.js?v=229","learn.js?v=229","layout.js?v=229","reference.js?v=229","polish.js?v=229","learn2.js?v=229","polish2.js?v=229","motivation.js?v=229","beginner.js?v=229","firststeps.js?v=229","simplify.js?v=229","custom.js?v=229","features.js?v=229","features2.js?v=229","game2.js?v=229","body.js?v=229","summary.js?v=229","understand.js?v=229","origin.js?v=229","whygame.js?v=229","qtypes4.js?v=229","play.js?v=229","formula.js?v=229","roadmap.js?v=229","patterns.js?v=229","calcbook.js?v=229","gamerank.js?v=229","juice.js?v=229","jump.js?v=229","motion.js?v=229","motion2.js?v=229","motion3.js?v=229","motion4.js?v=229","motion5.js?v=229","motion6.js?v=229","motion7.js?v=229","qpolish.js?v=229","rank.js?v=229","explain.js?v=229","termextra.js?v=229","termjump.js?v=229","menugroups.js?v=229", "newbie.js?v=229", "ipguide.js?v=229", "qmore.js?v=229", "sync.js?v=229", "misses.js?v=229", "altsol.js?v=229", "treefig.js?v=229", "figexplain.js?v=229","calcplus.js?v=229","readplus.js?v=229","readplus2.js?v=229","readplus3.js?v=229","readplus4.js?v=229","readplus5.js?v=229","readplus6.js?v=229","readplus7.js?v=229","readplus8.js?v=229","readplus9.js?v=229","readplus10.js?v=229","readplus11.js?v=229","readplus12.js?v=229","readplus13.js?v=229","readplus14.js?v=229","cbgame.js?v=229","hashtable.js?v=229","whyplus.js?v=229","calctips.js?v=229","math.js?v=229","guidesplit.js?v=229", "yomi.js?v=229", "compare.js?v=229", "qrcode.js?v=229","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

