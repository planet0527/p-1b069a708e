/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v212";
const FILES = ["./","index.html","data.js?v=212","visuals.js?v=212","glossary.js?v=212","terms.js?v=212","terms2.js?v=212","terms3.js?v=212","terms4.js?v=212","terms5.js?v=212","terms6.js?v=212","dbterms.js?v=212","easy.js?v=212","usage.js?v=212","lessons2.js?v=212","guide.js?v=212","questions.js?v=212","distinguish.js?v=212","distinguish2.js?v=212","distinguish3.js?v=212","distinguish4.js?v=212","distinguish5.js?v=212","distinguish6.js?v=212","diffix.js?v=212","qtypes.js?v=212","qtypes2.js?v=212","qtypes3.js?v=212","whynotes.js?v=212","balance.js?v=212","app.js?v=212","extras.js?v=212","learn.js?v=212","layout.js?v=212","reference.js?v=212","polish.js?v=212","learn2.js?v=212","polish2.js?v=212","motivation.js?v=212","beginner.js?v=212","firststeps.js?v=212","simplify.js?v=212","custom.js?v=212","features.js?v=212","features2.js?v=212","game2.js?v=212","body.js?v=212","summary.js?v=212","understand.js?v=212","origin.js?v=212","qtypes4.js?v=212","play.js?v=212","formula.js?v=212","roadmap.js?v=212","patterns.js?v=212","calcbook.js?v=212","gamerank.js?v=212","juice.js?v=212","jump.js?v=212","motion.js?v=212","motion2.js?v=212","motion3.js?v=212","motion4.js?v=212","motion5.js?v=212","motion6.js?v=212","motion7.js?v=212","qpolish.js?v=212","rank.js?v=212","explain.js?v=212","termextra.js?v=212","termjump.js?v=212","menugroups.js?v=212", "newbie.js?v=212", "ipguide.js?v=212", "qmore.js?v=212", "sync.js?v=212", "misses.js?v=212", "altsol.js?v=212", "treefig.js?v=212", "figexplain.js?v=212","calcplus.js?v=212","readplus.js?v=212","readplus2.js?v=212","readplus3.js?v=212","readplus4.js?v=212","readplus5.js?v=212","readplus6.js?v=212","readplus7.js?v=212","readplus8.js?v=212","readplus9.js?v=212","readplus10.js?v=212","readplus11.js?v=212","readplus12.js?v=212","readplus13.js?v=212","readplus14.js?v=212","hashtable.js?v=212","whyplus.js?v=212","calctips.js?v=212","math.js?v=212","guidesplit.js?v=212", "yomi.js?v=212", "qrcode.js?v=212","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

