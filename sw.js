/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v192";
const FILES = ["./","index.html","data.js?v=192","visuals.js?v=192","glossary.js?v=192","terms.js?v=192","terms2.js?v=192","terms3.js?v=192","terms4.js?v=192","terms5.js?v=192","terms6.js?v=192","dbterms.js?v=192","easy.js?v=192","usage.js?v=192","lessons2.js?v=192","guide.js?v=192","questions.js?v=192","distinguish.js?v=192","qtypes.js?v=192","qtypes2.js?v=192","qtypes3.js?v=192","whynotes.js?v=192","balance.js?v=192","app.js?v=192","extras.js?v=192","learn.js?v=192","layout.js?v=192","reference.js?v=192","polish.js?v=192","learn2.js?v=192","polish2.js?v=192","motivation.js?v=192","beginner.js?v=192","firststeps.js?v=192","simplify.js?v=192","custom.js?v=192","features.js?v=192","features2.js?v=192","game2.js?v=192","body.js?v=192","summary.js?v=192","understand.js?v=192","origin.js?v=192","qtypes4.js?v=192","play.js?v=192","formula.js?v=192","roadmap.js?v=192","patterns.js?v=192","calcbook.js?v=192","gamerank.js?v=192","juice.js?v=192","jump.js?v=192","motion.js?v=192","motion2.js?v=192","motion3.js?v=192","motion4.js?v=192","motion5.js?v=192","motion6.js?v=192","motion7.js?v=192","qpolish.js?v=192","rank.js?v=192","explain.js?v=192","termjump.js?v=192","menugroups.js?v=192", "newbie.js?v=192", "ipguide.js?v=192", "qmore.js?v=192", "sync.js?v=192", "misses.js?v=192", "altsol.js?v=192", "treefig.js?v=192", "figexplain.js?v=192","calcplus.js?v=192","readplus.js?v=192","readplus2.js?v=192","readplus3.js?v=192","readplus4.js?v=192","readplus5.js?v=192","readplus6.js?v=192","readplus7.js?v=192","readplus8.js?v=192","readplus9.js?v=192","readplus10.js?v=192","readplus11.js?v=192","readplus12.js?v=192","readplus13.js?v=192","readplus14.js?v=192","hashtable.js?v=192","whyplus.js?v=192","calctips.js?v=192","math.js?v=192","guidesplit.js?v=192", "yomi.js?v=192", "qrcode.js?v=192","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

