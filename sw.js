/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v213";
const FILES = ["./","index.html","data.js?v=213","visuals.js?v=213","glossary.js?v=213","terms.js?v=213","terms2.js?v=213","terms3.js?v=213","terms4.js?v=213","terms5.js?v=213","terms6.js?v=213","dbterms.js?v=213","easy.js?v=213","usage.js?v=213","lessons2.js?v=213","guide.js?v=213","questions.js?v=213","distinguish.js?v=213","distinguish2.js?v=213","distinguish3.js?v=213","distinguish4.js?v=213","distinguish5.js?v=213","distinguish6.js?v=213","distinguish7.js?v=213","diffix.js?v=213","qtypes.js?v=213","qtypes2.js?v=213","qtypes3.js?v=213","whynotes.js?v=213","balance.js?v=213","app.js?v=213","extras.js?v=213","learn.js?v=213","layout.js?v=213","reference.js?v=213","polish.js?v=213","learn2.js?v=213","polish2.js?v=213","motivation.js?v=213","beginner.js?v=213","firststeps.js?v=213","simplify.js?v=213","custom.js?v=213","features.js?v=213","features2.js?v=213","game2.js?v=213","body.js?v=213","summary.js?v=213","understand.js?v=213","origin.js?v=213","qtypes4.js?v=213","play.js?v=213","formula.js?v=213","roadmap.js?v=213","patterns.js?v=213","calcbook.js?v=213","gamerank.js?v=213","juice.js?v=213","jump.js?v=213","motion.js?v=213","motion2.js?v=213","motion3.js?v=213","motion4.js?v=213","motion5.js?v=213","motion6.js?v=213","motion7.js?v=213","qpolish.js?v=213","rank.js?v=213","explain.js?v=213","termextra.js?v=213","termjump.js?v=213","menugroups.js?v=213", "newbie.js?v=213", "ipguide.js?v=213", "qmore.js?v=213", "sync.js?v=213", "misses.js?v=213", "altsol.js?v=213", "treefig.js?v=213", "figexplain.js?v=213","calcplus.js?v=213","readplus.js?v=213","readplus2.js?v=213","readplus3.js?v=213","readplus4.js?v=213","readplus5.js?v=213","readplus6.js?v=213","readplus7.js?v=213","readplus8.js?v=213","readplus9.js?v=213","readplus10.js?v=213","readplus11.js?v=213","readplus12.js?v=213","readplus13.js?v=213","readplus14.js?v=213","hashtable.js?v=213","whyplus.js?v=213","calctips.js?v=213","math.js?v=213","guidesplit.js?v=213", "yomi.js?v=213", "qrcode.js?v=213","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

