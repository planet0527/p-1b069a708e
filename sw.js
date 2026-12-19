/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v214";
const FILES = ["./","index.html","data.js?v=214","visuals.js?v=214","glossary.js?v=214","terms.js?v=214","terms2.js?v=214","terms3.js?v=214","terms4.js?v=214","terms5.js?v=214","terms6.js?v=214","dbterms.js?v=214","easy.js?v=214","usage.js?v=214","lessons2.js?v=214","guide.js?v=214","questions.js?v=214","distinguish.js?v=214","distinguish2.js?v=214","distinguish3.js?v=214","distinguish4.js?v=214","distinguish5.js?v=214","distinguish6.js?v=214","distinguish7.js?v=214","distinguish8.js?v=214","diffix.js?v=214","qtypes.js?v=214","qtypes2.js?v=214","qtypes3.js?v=214","whynotes.js?v=214","balance.js?v=214","app.js?v=214","extras.js?v=214","learn.js?v=214","layout.js?v=214","reference.js?v=214","polish.js?v=214","learn2.js?v=214","polish2.js?v=214","motivation.js?v=214","beginner.js?v=214","firststeps.js?v=214","simplify.js?v=214","custom.js?v=214","features.js?v=214","features2.js?v=214","game2.js?v=214","body.js?v=214","summary.js?v=214","understand.js?v=214","origin.js?v=214","qtypes4.js?v=214","play.js?v=214","formula.js?v=214","roadmap.js?v=214","patterns.js?v=214","calcbook.js?v=214","gamerank.js?v=214","juice.js?v=214","jump.js?v=214","motion.js?v=214","motion2.js?v=214","motion3.js?v=214","motion4.js?v=214","motion5.js?v=214","motion6.js?v=214","motion7.js?v=214","qpolish.js?v=214","rank.js?v=214","explain.js?v=214","termextra.js?v=214","termjump.js?v=214","menugroups.js?v=214", "newbie.js?v=214", "ipguide.js?v=214", "qmore.js?v=214", "sync.js?v=214", "misses.js?v=214", "altsol.js?v=214", "treefig.js?v=214", "figexplain.js?v=214","calcplus.js?v=214","readplus.js?v=214","readplus2.js?v=214","readplus3.js?v=214","readplus4.js?v=214","readplus5.js?v=214","readplus6.js?v=214","readplus7.js?v=214","readplus8.js?v=214","readplus9.js?v=214","readplus10.js?v=214","readplus11.js?v=214","readplus12.js?v=214","readplus13.js?v=214","readplus14.js?v=214","hashtable.js?v=214","whyplus.js?v=214","calctips.js?v=214","math.js?v=214","guidesplit.js?v=214", "yomi.js?v=214", "qrcode.js?v=214","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

