/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v186";
const FILES = ["./","index.html","data.js?v=186","visuals.js?v=186","glossary.js?v=186","terms.js?v=186","terms2.js?v=186","terms3.js?v=186","terms4.js?v=186","terms5.js?v=186","terms6.js?v=186","dbterms.js?v=186","easy.js?v=186","usage.js?v=186","lessons2.js?v=186","guide.js?v=186","questions.js?v=186","distinguish.js?v=186","qtypes.js?v=186","qtypes2.js?v=186","qtypes3.js?v=186","whynotes.js?v=186","balance.js?v=186","app.js?v=186","extras.js?v=186","learn.js?v=186","layout.js?v=186","reference.js?v=186","polish.js?v=186","learn2.js?v=186","polish2.js?v=186","motivation.js?v=186","beginner.js?v=186","firststeps.js?v=186","simplify.js?v=186","custom.js?v=186","features.js?v=186","features2.js?v=186","game2.js?v=186","body.js?v=186","summary.js?v=186","understand.js?v=186","origin.js?v=186","qtypes4.js?v=186","play.js?v=186","formula.js?v=186","roadmap.js?v=186","patterns.js?v=186","calcbook.js?v=186","gamerank.js?v=186","juice.js?v=186","jump.js?v=186","motion.js?v=186","motion2.js?v=186","motion3.js?v=186","motion4.js?v=186","motion5.js?v=186","motion6.js?v=186","motion7.js?v=186","qpolish.js?v=186","rank.js?v=186","explain.js?v=186","termjump.js?v=186","menugroups.js?v=186", "newbie.js?v=186", "ipguide.js?v=186", "qmore.js?v=186", "sync.js?v=186", "misses.js?v=186", "altsol.js?v=186", "treefig.js?v=186", "figexplain.js?v=186","calcplus.js?v=186","readplus.js?v=186","readplus2.js?v=186","readplus3.js?v=186","readplus4.js?v=186","readplus5.js?v=186","readplus6.js?v=186","readplus7.js?v=186","readplus8.js?v=186","readplus9.js?v=186","readplus10.js?v=186","readplus11.js?v=186","whyplus.js?v=186","calctips.js?v=186","math.js?v=186","guidesplit.js?v=186", "yomi.js?v=186", "qrcode.js?v=186","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

