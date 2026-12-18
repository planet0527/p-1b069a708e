/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v200";
const FILES = ["./","index.html","data.js?v=200","visuals.js?v=200","glossary.js?v=200","terms.js?v=200","terms2.js?v=200","terms3.js?v=200","terms4.js?v=200","terms5.js?v=200","terms6.js?v=200","dbterms.js?v=200","easy.js?v=200","usage.js?v=200","lessons2.js?v=200","guide.js?v=200","questions.js?v=200","distinguish.js?v=200","distinguish2.js?v=200","distinguish3.js?v=200","diffix.js?v=200","qtypes.js?v=200","qtypes2.js?v=200","qtypes3.js?v=200","whynotes.js?v=200","balance.js?v=200","app.js?v=200","extras.js?v=200","learn.js?v=200","layout.js?v=200","reference.js?v=200","polish.js?v=200","learn2.js?v=200","polish2.js?v=200","motivation.js?v=200","beginner.js?v=200","firststeps.js?v=200","simplify.js?v=200","custom.js?v=200","features.js?v=200","features2.js?v=200","game2.js?v=200","body.js?v=200","summary.js?v=200","understand.js?v=200","origin.js?v=200","qtypes4.js?v=200","play.js?v=200","formula.js?v=200","roadmap.js?v=200","patterns.js?v=200","calcbook.js?v=200","gamerank.js?v=200","juice.js?v=200","jump.js?v=200","motion.js?v=200","motion2.js?v=200","motion3.js?v=200","motion4.js?v=200","motion5.js?v=200","motion6.js?v=200","motion7.js?v=200","qpolish.js?v=200","rank.js?v=200","explain.js?v=200","termjump.js?v=200","menugroups.js?v=200", "newbie.js?v=200", "ipguide.js?v=200", "qmore.js?v=200", "sync.js?v=200", "misses.js?v=200", "altsol.js?v=200", "treefig.js?v=200", "figexplain.js?v=200","calcplus.js?v=200","readplus.js?v=200","readplus2.js?v=200","readplus3.js?v=200","readplus4.js?v=200","readplus5.js?v=200","readplus6.js?v=200","readplus7.js?v=200","readplus8.js?v=200","readplus9.js?v=200","readplus10.js?v=200","readplus11.js?v=200","readplus12.js?v=200","readplus13.js?v=200","readplus14.js?v=200","hashtable.js?v=200","whyplus.js?v=200","calctips.js?v=200","math.js?v=200","guidesplit.js?v=200", "yomi.js?v=200", "qrcode.js?v=200","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

