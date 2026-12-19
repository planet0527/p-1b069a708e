/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v221";
const FILES = ["./","index.html","data.js?v=221","visuals.js?v=221","glossary.js?v=221","terms.js?v=221","terms2.js?v=221","terms3.js?v=221","terms4.js?v=221","terms5.js?v=221","terms6.js?v=221","dbterms.js?v=221","easy.js?v=221","usage.js?v=221","lessons2.js?v=221","guide.js?v=221","questions.js?v=221","distinguish.js?v=221","distinguish2.js?v=221","distinguish3.js?v=221","distinguish4.js?v=221","distinguish5.js?v=221","distinguish6.js?v=221","distinguish7.js?v=221","distinguish8.js?v=221","distinguish9.js?v=221","distinguish10.js?v=221","distinguish11.js?v=221","distinguish12.js?v=221","distinguish13.js?v=221","distinguish14.js?v=221","termsgame.js?v=221","diffix.js?v=221","qtypes.js?v=221","qtypes2.js?v=221","qtypes3.js?v=221","whynotes.js?v=221","balance.js?v=221","app.js?v=221","extras.js?v=221","learn.js?v=221","layout.js?v=221","reference.js?v=221","polish.js?v=221","learn2.js?v=221","polish2.js?v=221","motivation.js?v=221","beginner.js?v=221","firststeps.js?v=221","simplify.js?v=221","custom.js?v=221","features.js?v=221","features2.js?v=221","game2.js?v=221","body.js?v=221","summary.js?v=221","understand.js?v=221","origin.js?v=221","whygame.js?v=221","qtypes4.js?v=221","play.js?v=221","formula.js?v=221","roadmap.js?v=221","patterns.js?v=221","calcbook.js?v=221","gamerank.js?v=221","juice.js?v=221","jump.js?v=221","motion.js?v=221","motion2.js?v=221","motion3.js?v=221","motion4.js?v=221","motion5.js?v=221","motion6.js?v=221","motion7.js?v=221","qpolish.js?v=221","rank.js?v=221","explain.js?v=221","termextra.js?v=221","termjump.js?v=221","menugroups.js?v=221", "newbie.js?v=221", "ipguide.js?v=221", "qmore.js?v=221", "sync.js?v=221", "misses.js?v=221", "altsol.js?v=221", "treefig.js?v=221", "figexplain.js?v=221","calcplus.js?v=221","readplus.js?v=221","readplus2.js?v=221","readplus3.js?v=221","readplus4.js?v=221","readplus5.js?v=221","readplus6.js?v=221","readplus7.js?v=221","readplus8.js?v=221","readplus9.js?v=221","readplus10.js?v=221","readplus11.js?v=221","readplus12.js?v=221","readplus13.js?v=221","readplus14.js?v=221","cbgame.js?v=221","hashtable.js?v=221","whyplus.js?v=221","calctips.js?v=221","math.js?v=221","guidesplit.js?v=221", "yomi.js?v=221", "qrcode.js?v=221","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

