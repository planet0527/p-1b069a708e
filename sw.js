/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v198";
const FILES = ["./","index.html","data.js?v=198","visuals.js?v=198","glossary.js?v=198","terms.js?v=198","terms2.js?v=198","terms3.js?v=198","terms4.js?v=198","terms5.js?v=198","terms6.js?v=198","dbterms.js?v=198","easy.js?v=198","usage.js?v=198","lessons2.js?v=198","guide.js?v=198","questions.js?v=198","distinguish.js?v=198","distinguish2.js?v=198","qtypes.js?v=198","qtypes2.js?v=198","qtypes3.js?v=198","whynotes.js?v=198","balance.js?v=198","app.js?v=198","extras.js?v=198","learn.js?v=198","layout.js?v=198","reference.js?v=198","polish.js?v=198","learn2.js?v=198","polish2.js?v=198","motivation.js?v=198","beginner.js?v=198","firststeps.js?v=198","simplify.js?v=198","custom.js?v=198","features.js?v=198","features2.js?v=198","game2.js?v=198","body.js?v=198","summary.js?v=198","understand.js?v=198","origin.js?v=198","qtypes4.js?v=198","play.js?v=198","formula.js?v=198","roadmap.js?v=198","patterns.js?v=198","calcbook.js?v=198","gamerank.js?v=198","juice.js?v=198","jump.js?v=198","motion.js?v=198","motion2.js?v=198","motion3.js?v=198","motion4.js?v=198","motion5.js?v=198","motion6.js?v=198","motion7.js?v=198","qpolish.js?v=198","rank.js?v=198","explain.js?v=198","termjump.js?v=198","menugroups.js?v=198", "newbie.js?v=198", "ipguide.js?v=198", "qmore.js?v=198", "sync.js?v=198", "misses.js?v=198", "altsol.js?v=198", "treefig.js?v=198", "figexplain.js?v=198","calcplus.js?v=198","readplus.js?v=198","readplus2.js?v=198","readplus3.js?v=198","readplus4.js?v=198","readplus5.js?v=198","readplus6.js?v=198","readplus7.js?v=198","readplus8.js?v=198","readplus9.js?v=198","readplus10.js?v=198","readplus11.js?v=198","readplus12.js?v=198","readplus13.js?v=198","readplus14.js?v=198","hashtable.js?v=198","whyplus.js?v=198","calctips.js?v=198","math.js?v=198","guidesplit.js?v=198", "yomi.js?v=198", "qrcode.js?v=198","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

