/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v211";
const FILES = ["./","index.html","data.js?v=211","visuals.js?v=211","glossary.js?v=211","terms.js?v=211","terms2.js?v=211","terms3.js?v=211","terms4.js?v=211","terms5.js?v=211","terms6.js?v=211","dbterms.js?v=211","easy.js?v=211","usage.js?v=211","lessons2.js?v=211","guide.js?v=211","questions.js?v=211","distinguish.js?v=211","distinguish2.js?v=211","distinguish3.js?v=211","distinguish4.js?v=211","distinguish5.js?v=211","diffix.js?v=211","qtypes.js?v=211","qtypes2.js?v=211","qtypes3.js?v=211","whynotes.js?v=211","balance.js?v=211","app.js?v=211","extras.js?v=211","learn.js?v=211","layout.js?v=211","reference.js?v=211","polish.js?v=211","learn2.js?v=211","polish2.js?v=211","motivation.js?v=211","beginner.js?v=211","firststeps.js?v=211","simplify.js?v=211","custom.js?v=211","features.js?v=211","features2.js?v=211","game2.js?v=211","body.js?v=211","summary.js?v=211","understand.js?v=211","origin.js?v=211","qtypes4.js?v=211","play.js?v=211","formula.js?v=211","roadmap.js?v=211","patterns.js?v=211","calcbook.js?v=211","gamerank.js?v=211","juice.js?v=211","jump.js?v=211","motion.js?v=211","motion2.js?v=211","motion3.js?v=211","motion4.js?v=211","motion5.js?v=211","motion6.js?v=211","motion7.js?v=211","qpolish.js?v=211","rank.js?v=211","explain.js?v=211","termextra.js?v=211","termjump.js?v=211","menugroups.js?v=211", "newbie.js?v=211", "ipguide.js?v=211", "qmore.js?v=211", "sync.js?v=211", "misses.js?v=211", "altsol.js?v=211", "treefig.js?v=211", "figexplain.js?v=211","calcplus.js?v=211","readplus.js?v=211","readplus2.js?v=211","readplus3.js?v=211","readplus4.js?v=211","readplus5.js?v=211","readplus6.js?v=211","readplus7.js?v=211","readplus8.js?v=211","readplus9.js?v=211","readplus10.js?v=211","readplus11.js?v=211","readplus12.js?v=211","readplus13.js?v=211","readplus14.js?v=211","hashtable.js?v=211","whyplus.js?v=211","calctips.js?v=211","math.js?v=211","guidesplit.js?v=211", "yomi.js?v=211", "qrcode.js?v=211","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

