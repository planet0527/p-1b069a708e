/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v226";
const FILES = ["./","index.html","data.js?v=226","visuals.js?v=226","glossary.js?v=226","terms.js?v=226","terms2.js?v=226","terms3.js?v=226","terms4.js?v=226","terms5.js?v=226","terms6.js?v=226","dbterms.js?v=226","easy.js?v=226","usage.js?v=226","lessons2.js?v=226","guide.js?v=226","questions.js?v=226","distinguish.js?v=226","distinguish2.js?v=226","distinguish3.js?v=226","distinguish4.js?v=226","distinguish5.js?v=226","distinguish6.js?v=226","distinguish7.js?v=226","distinguish8.js?v=226","distinguish9.js?v=226","distinguish10.js?v=226","distinguish11.js?v=226","distinguish12.js?v=226","distinguish13.js?v=226","distinguish14.js?v=226","distinguish15.js?v=226","distinguish16.js?v=226","termsgame.js?v=226","diffix.js?v=226","qtypes.js?v=226","qtypes2.js?v=226","qtypes3.js?v=226","whynotes.js?v=226","balance.js?v=226","app.js?v=226","extras.js?v=226","learn.js?v=226","layout.js?v=226","reference.js?v=226","polish.js?v=226","learn2.js?v=226","polish2.js?v=226","motivation.js?v=226","beginner.js?v=226","firststeps.js?v=226","simplify.js?v=226","custom.js?v=226","features.js?v=226","features2.js?v=226","game2.js?v=226","body.js?v=226","summary.js?v=226","understand.js?v=226","origin.js?v=226","whygame.js?v=226","qtypes4.js?v=226","play.js?v=226","formula.js?v=226","roadmap.js?v=226","patterns.js?v=226","calcbook.js?v=226","gamerank.js?v=226","juice.js?v=226","jump.js?v=226","motion.js?v=226","motion2.js?v=226","motion3.js?v=226","motion4.js?v=226","motion5.js?v=226","motion6.js?v=226","motion7.js?v=226","qpolish.js?v=226","rank.js?v=226","explain.js?v=226","termextra.js?v=226","termjump.js?v=226","menugroups.js?v=226", "newbie.js?v=226", "ipguide.js?v=226", "qmore.js?v=226", "sync.js?v=226", "misses.js?v=226", "altsol.js?v=226", "treefig.js?v=226", "figexplain.js?v=226","calcplus.js?v=226","readplus.js?v=226","readplus2.js?v=226","readplus3.js?v=226","readplus4.js?v=226","readplus5.js?v=226","readplus6.js?v=226","readplus7.js?v=226","readplus8.js?v=226","readplus9.js?v=226","readplus10.js?v=226","readplus11.js?v=226","readplus12.js?v=226","readplus13.js?v=226","readplus14.js?v=226","cbgame.js?v=226","hashtable.js?v=226","whyplus.js?v=226","calctips.js?v=226","math.js?v=226","guidesplit.js?v=226", "yomi.js?v=226", "qrcode.js?v=226","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

