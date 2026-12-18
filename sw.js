/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v206";
const FILES = ["./","index.html","data.js?v=206","visuals.js?v=206","glossary.js?v=206","terms.js?v=206","terms2.js?v=206","terms3.js?v=206","terms4.js?v=206","terms5.js?v=206","terms6.js?v=206","dbterms.js?v=206","easy.js?v=206","usage.js?v=206","lessons2.js?v=206","guide.js?v=206","questions.js?v=206","distinguish.js?v=206","distinguish2.js?v=206","distinguish3.js?v=206","diffix.js?v=206","qtypes.js?v=206","qtypes2.js?v=206","qtypes3.js?v=206","whynotes.js?v=206","balance.js?v=206","app.js?v=206","extras.js?v=206","learn.js?v=206","layout.js?v=206","reference.js?v=206","polish.js?v=206","learn2.js?v=206","polish2.js?v=206","motivation.js?v=206","beginner.js?v=206","firststeps.js?v=206","simplify.js?v=206","custom.js?v=206","features.js?v=206","features2.js?v=206","game2.js?v=206","body.js?v=206","summary.js?v=206","understand.js?v=206","origin.js?v=206","qtypes4.js?v=206","play.js?v=206","formula.js?v=206","roadmap.js?v=206","patterns.js?v=206","calcbook.js?v=206","gamerank.js?v=206","juice.js?v=206","jump.js?v=206","motion.js?v=206","motion2.js?v=206","motion3.js?v=206","motion4.js?v=206","motion5.js?v=206","motion6.js?v=206","motion7.js?v=206","qpolish.js?v=206","rank.js?v=206","explain.js?v=206","termjump.js?v=206","menugroups.js?v=206", "newbie.js?v=206", "ipguide.js?v=206", "qmore.js?v=206", "sync.js?v=206", "misses.js?v=206", "altsol.js?v=206", "treefig.js?v=206", "figexplain.js?v=206","calcplus.js?v=206","readplus.js?v=206","readplus2.js?v=206","readplus3.js?v=206","readplus4.js?v=206","readplus5.js?v=206","readplus6.js?v=206","readplus7.js?v=206","readplus8.js?v=206","readplus9.js?v=206","readplus10.js?v=206","readplus11.js?v=206","readplus12.js?v=206","readplus13.js?v=206","readplus14.js?v=206","hashtable.js?v=206","whyplus.js?v=206","calctips.js?v=206","math.js?v=206","guidesplit.js?v=206", "yomi.js?v=206", "qrcode.js?v=206","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

