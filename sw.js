/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v219";
const FILES = ["./","index.html","data.js?v=219","visuals.js?v=219","glossary.js?v=219","terms.js?v=219","terms2.js?v=219","terms3.js?v=219","terms4.js?v=219","terms5.js?v=219","terms6.js?v=219","dbterms.js?v=219","easy.js?v=219","usage.js?v=219","lessons2.js?v=219","guide.js?v=219","questions.js?v=219","distinguish.js?v=219","distinguish2.js?v=219","distinguish3.js?v=219","distinguish4.js?v=219","distinguish5.js?v=219","distinguish6.js?v=219","distinguish7.js?v=219","distinguish8.js?v=219","distinguish9.js?v=219","distinguish10.js?v=219","distinguish11.js?v=219","distinguish12.js?v=219","termsgame.js?v=219","diffix.js?v=219","qtypes.js?v=219","qtypes2.js?v=219","qtypes3.js?v=219","whynotes.js?v=219","balance.js?v=219","app.js?v=219","extras.js?v=219","learn.js?v=219","layout.js?v=219","reference.js?v=219","polish.js?v=219","learn2.js?v=219","polish2.js?v=219","motivation.js?v=219","beginner.js?v=219","firststeps.js?v=219","simplify.js?v=219","custom.js?v=219","features.js?v=219","features2.js?v=219","game2.js?v=219","body.js?v=219","summary.js?v=219","understand.js?v=219","origin.js?v=219","whygame.js?v=219","qtypes4.js?v=219","play.js?v=219","formula.js?v=219","roadmap.js?v=219","patterns.js?v=219","calcbook.js?v=219","gamerank.js?v=219","juice.js?v=219","jump.js?v=219","motion.js?v=219","motion2.js?v=219","motion3.js?v=219","motion4.js?v=219","motion5.js?v=219","motion6.js?v=219","motion7.js?v=219","qpolish.js?v=219","rank.js?v=219","explain.js?v=219","termextra.js?v=219","termjump.js?v=219","menugroups.js?v=219", "newbie.js?v=219", "ipguide.js?v=219", "qmore.js?v=219", "sync.js?v=219", "misses.js?v=219", "altsol.js?v=219", "treefig.js?v=219", "figexplain.js?v=219","calcplus.js?v=219","readplus.js?v=219","readplus2.js?v=219","readplus3.js?v=219","readplus4.js?v=219","readplus5.js?v=219","readplus6.js?v=219","readplus7.js?v=219","readplus8.js?v=219","readplus9.js?v=219","readplus10.js?v=219","readplus11.js?v=219","readplus12.js?v=219","readplus13.js?v=219","readplus14.js?v=219","cbgame.js?v=219","hashtable.js?v=219","whyplus.js?v=219","calctips.js?v=219","math.js?v=219","guidesplit.js?v=219", "yomi.js?v=219", "qrcode.js?v=219","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

