/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v222";
const FILES = ["./","index.html","data.js?v=222","visuals.js?v=222","glossary.js?v=222","terms.js?v=222","terms2.js?v=222","terms3.js?v=222","terms4.js?v=222","terms5.js?v=222","terms6.js?v=222","dbterms.js?v=222","easy.js?v=222","usage.js?v=222","lessons2.js?v=222","guide.js?v=222","questions.js?v=222","distinguish.js?v=222","distinguish2.js?v=222","distinguish3.js?v=222","distinguish4.js?v=222","distinguish5.js?v=222","distinguish6.js?v=222","distinguish7.js?v=222","distinguish8.js?v=222","distinguish9.js?v=222","distinguish10.js?v=222","distinguish11.js?v=222","distinguish12.js?v=222","distinguish13.js?v=222","distinguish14.js?v=222","distinguish15.js?v=222","termsgame.js?v=222","diffix.js?v=222","qtypes.js?v=222","qtypes2.js?v=222","qtypes3.js?v=222","whynotes.js?v=222","balance.js?v=222","app.js?v=222","extras.js?v=222","learn.js?v=222","layout.js?v=222","reference.js?v=222","polish.js?v=222","learn2.js?v=222","polish2.js?v=222","motivation.js?v=222","beginner.js?v=222","firststeps.js?v=222","simplify.js?v=222","custom.js?v=222","features.js?v=222","features2.js?v=222","game2.js?v=222","body.js?v=222","summary.js?v=222","understand.js?v=222","origin.js?v=222","whygame.js?v=222","qtypes4.js?v=222","play.js?v=222","formula.js?v=222","roadmap.js?v=222","patterns.js?v=222","calcbook.js?v=222","gamerank.js?v=222","juice.js?v=222","jump.js?v=222","motion.js?v=222","motion2.js?v=222","motion3.js?v=222","motion4.js?v=222","motion5.js?v=222","motion6.js?v=222","motion7.js?v=222","qpolish.js?v=222","rank.js?v=222","explain.js?v=222","termextra.js?v=222","termjump.js?v=222","menugroups.js?v=222", "newbie.js?v=222", "ipguide.js?v=222", "qmore.js?v=222", "sync.js?v=222", "misses.js?v=222", "altsol.js?v=222", "treefig.js?v=222", "figexplain.js?v=222","calcplus.js?v=222","readplus.js?v=222","readplus2.js?v=222","readplus3.js?v=222","readplus4.js?v=222","readplus5.js?v=222","readplus6.js?v=222","readplus7.js?v=222","readplus8.js?v=222","readplus9.js?v=222","readplus10.js?v=222","readplus11.js?v=222","readplus12.js?v=222","readplus13.js?v=222","readplus14.js?v=222","cbgame.js?v=222","hashtable.js?v=222","whyplus.js?v=222","calctips.js?v=222","math.js?v=222","guidesplit.js?v=222", "yomi.js?v=222", "qrcode.js?v=222","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

