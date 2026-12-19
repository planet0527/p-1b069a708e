/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v223";
const FILES = ["./","index.html","data.js?v=223","visuals.js?v=223","glossary.js?v=223","terms.js?v=223","terms2.js?v=223","terms3.js?v=223","terms4.js?v=223","terms5.js?v=223","terms6.js?v=223","dbterms.js?v=223","easy.js?v=223","usage.js?v=223","lessons2.js?v=223","guide.js?v=223","questions.js?v=223","distinguish.js?v=223","distinguish2.js?v=223","distinguish3.js?v=223","distinguish4.js?v=223","distinguish5.js?v=223","distinguish6.js?v=223","distinguish7.js?v=223","distinguish8.js?v=223","distinguish9.js?v=223","distinguish10.js?v=223","distinguish11.js?v=223","distinguish12.js?v=223","distinguish13.js?v=223","distinguish14.js?v=223","distinguish15.js?v=223","distinguish16.js?v=223","termsgame.js?v=223","diffix.js?v=223","qtypes.js?v=223","qtypes2.js?v=223","qtypes3.js?v=223","whynotes.js?v=223","balance.js?v=223","app.js?v=223","extras.js?v=223","learn.js?v=223","layout.js?v=223","reference.js?v=223","polish.js?v=223","learn2.js?v=223","polish2.js?v=223","motivation.js?v=223","beginner.js?v=223","firststeps.js?v=223","simplify.js?v=223","custom.js?v=223","features.js?v=223","features2.js?v=223","game2.js?v=223","body.js?v=223","summary.js?v=223","understand.js?v=223","origin.js?v=223","whygame.js?v=223","qtypes4.js?v=223","play.js?v=223","formula.js?v=223","roadmap.js?v=223","patterns.js?v=223","calcbook.js?v=223","gamerank.js?v=223","juice.js?v=223","jump.js?v=223","motion.js?v=223","motion2.js?v=223","motion3.js?v=223","motion4.js?v=223","motion5.js?v=223","motion6.js?v=223","motion7.js?v=223","qpolish.js?v=223","rank.js?v=223","explain.js?v=223","termextra.js?v=223","termjump.js?v=223","menugroups.js?v=223", "newbie.js?v=223", "ipguide.js?v=223", "qmore.js?v=223", "sync.js?v=223", "misses.js?v=223", "altsol.js?v=223", "treefig.js?v=223", "figexplain.js?v=223","calcplus.js?v=223","readplus.js?v=223","readplus2.js?v=223","readplus3.js?v=223","readplus4.js?v=223","readplus5.js?v=223","readplus6.js?v=223","readplus7.js?v=223","readplus8.js?v=223","readplus9.js?v=223","readplus10.js?v=223","readplus11.js?v=223","readplus12.js?v=223","readplus13.js?v=223","readplus14.js?v=223","cbgame.js?v=223","hashtable.js?v=223","whyplus.js?v=223","calctips.js?v=223","math.js?v=223","guidesplit.js?v=223", "yomi.js?v=223", "qrcode.js?v=223","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

