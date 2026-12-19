/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v224";
const FILES = ["./","index.html","data.js?v=224","visuals.js?v=224","glossary.js?v=224","terms.js?v=224","terms2.js?v=224","terms3.js?v=224","terms4.js?v=224","terms5.js?v=224","terms6.js?v=224","dbterms.js?v=224","easy.js?v=224","usage.js?v=224","lessons2.js?v=224","guide.js?v=224","questions.js?v=224","distinguish.js?v=224","distinguish2.js?v=224","distinguish3.js?v=224","distinguish4.js?v=224","distinguish5.js?v=224","distinguish6.js?v=224","distinguish7.js?v=224","distinguish8.js?v=224","distinguish9.js?v=224","distinguish10.js?v=224","distinguish11.js?v=224","distinguish12.js?v=224","distinguish13.js?v=224","distinguish14.js?v=224","distinguish15.js?v=224","distinguish16.js?v=224","termsgame.js?v=224","diffix.js?v=224","qtypes.js?v=224","qtypes2.js?v=224","qtypes3.js?v=224","whynotes.js?v=224","balance.js?v=224","app.js?v=224","extras.js?v=224","learn.js?v=224","layout.js?v=224","reference.js?v=224","polish.js?v=224","learn2.js?v=224","polish2.js?v=224","motivation.js?v=224","beginner.js?v=224","firststeps.js?v=224","simplify.js?v=224","custom.js?v=224","features.js?v=224","features2.js?v=224","game2.js?v=224","body.js?v=224","summary.js?v=224","understand.js?v=224","origin.js?v=224","whygame.js?v=224","qtypes4.js?v=224","play.js?v=224","formula.js?v=224","roadmap.js?v=224","patterns.js?v=224","calcbook.js?v=224","gamerank.js?v=224","juice.js?v=224","jump.js?v=224","motion.js?v=224","motion2.js?v=224","motion3.js?v=224","motion4.js?v=224","motion5.js?v=224","motion6.js?v=224","motion7.js?v=224","qpolish.js?v=224","rank.js?v=224","explain.js?v=224","termextra.js?v=224","termjump.js?v=224","menugroups.js?v=224", "newbie.js?v=224", "ipguide.js?v=224", "qmore.js?v=224", "sync.js?v=224", "misses.js?v=224", "altsol.js?v=224", "treefig.js?v=224", "figexplain.js?v=224","calcplus.js?v=224","readplus.js?v=224","readplus2.js?v=224","readplus3.js?v=224","readplus4.js?v=224","readplus5.js?v=224","readplus6.js?v=224","readplus7.js?v=224","readplus8.js?v=224","readplus9.js?v=224","readplus10.js?v=224","readplus11.js?v=224","readplus12.js?v=224","readplus13.js?v=224","readplus14.js?v=224","cbgame.js?v=224","hashtable.js?v=224","whyplus.js?v=224","calctips.js?v=224","math.js?v=224","guidesplit.js?v=224", "yomi.js?v=224", "qrcode.js?v=224","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

