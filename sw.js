/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v217";
const FILES = ["./","index.html","data.js?v=217","visuals.js?v=217","glossary.js?v=217","terms.js?v=217","terms2.js?v=217","terms3.js?v=217","terms4.js?v=217","terms5.js?v=217","terms6.js?v=217","dbterms.js?v=217","easy.js?v=217","usage.js?v=217","lessons2.js?v=217","guide.js?v=217","questions.js?v=217","distinguish.js?v=217","distinguish2.js?v=217","distinguish3.js?v=217","distinguish4.js?v=217","distinguish5.js?v=217","distinguish6.js?v=217","distinguish7.js?v=217","distinguish8.js?v=217","distinguish9.js?v=217","distinguish10.js?v=217","distinguish11.js?v=217","diffix.js?v=217","qtypes.js?v=217","qtypes2.js?v=217","qtypes3.js?v=217","whynotes.js?v=217","balance.js?v=217","app.js?v=217","extras.js?v=217","learn.js?v=217","layout.js?v=217","reference.js?v=217","polish.js?v=217","learn2.js?v=217","polish2.js?v=217","motivation.js?v=217","beginner.js?v=217","firststeps.js?v=217","simplify.js?v=217","custom.js?v=217","features.js?v=217","features2.js?v=217","game2.js?v=217","body.js?v=217","summary.js?v=217","understand.js?v=217","origin.js?v=217","qtypes4.js?v=217","play.js?v=217","formula.js?v=217","roadmap.js?v=217","patterns.js?v=217","calcbook.js?v=217","gamerank.js?v=217","juice.js?v=217","jump.js?v=217","motion.js?v=217","motion2.js?v=217","motion3.js?v=217","motion4.js?v=217","motion5.js?v=217","motion6.js?v=217","motion7.js?v=217","qpolish.js?v=217","rank.js?v=217","explain.js?v=217","termextra.js?v=217","termjump.js?v=217","menugroups.js?v=217", "newbie.js?v=217", "ipguide.js?v=217", "qmore.js?v=217", "sync.js?v=217", "misses.js?v=217", "altsol.js?v=217", "treefig.js?v=217", "figexplain.js?v=217","calcplus.js?v=217","readplus.js?v=217","readplus2.js?v=217","readplus3.js?v=217","readplus4.js?v=217","readplus5.js?v=217","readplus6.js?v=217","readplus7.js?v=217","readplus8.js?v=217","readplus9.js?v=217","readplus10.js?v=217","readplus11.js?v=217","readplus12.js?v=217","readplus13.js?v=217","readplus14.js?v=217","hashtable.js?v=217","whyplus.js?v=217","calctips.js?v=217","math.js?v=217","guidesplit.js?v=217", "yomi.js?v=217", "qrcode.js?v=217","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

