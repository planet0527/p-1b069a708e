/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v185";
const FILES = ["./","index.html","data.js?v=185","visuals.js?v=185","glossary.js?v=185","terms.js?v=185","terms2.js?v=185","terms3.js?v=185","terms4.js?v=185","terms5.js?v=185","terms6.js?v=185","dbterms.js?v=185","easy.js?v=185","usage.js?v=185","lessons2.js?v=185","guide.js?v=185","questions.js?v=185","distinguish.js?v=185","qtypes.js?v=185","qtypes2.js?v=185","qtypes3.js?v=185","whynotes.js?v=185","balance.js?v=185","app.js?v=185","extras.js?v=185","learn.js?v=185","layout.js?v=185","reference.js?v=185","polish.js?v=185","learn2.js?v=185","polish2.js?v=185","motivation.js?v=185","beginner.js?v=185","firststeps.js?v=185","simplify.js?v=185","custom.js?v=185","features.js?v=185","features2.js?v=185","game2.js?v=185","body.js?v=185","summary.js?v=185","understand.js?v=185","origin.js?v=185","qtypes4.js?v=185","play.js?v=185","formula.js?v=185","roadmap.js?v=185","patterns.js?v=185","calcbook.js?v=185","gamerank.js?v=185","juice.js?v=185","jump.js?v=185","motion.js?v=185","motion2.js?v=185","motion3.js?v=185","motion4.js?v=185","motion5.js?v=185","motion6.js?v=185","motion7.js?v=185","qpolish.js?v=185","rank.js?v=185","explain.js?v=185","termjump.js?v=185","menugroups.js?v=185", "newbie.js?v=185", "ipguide.js?v=185", "qmore.js?v=185", "sync.js?v=185", "misses.js?v=185", "altsol.js?v=185", "treefig.js?v=185", "figexplain.js?v=185","calcplus.js?v=185","readplus.js?v=185","readplus2.js?v=185","readplus3.js?v=185","readplus4.js?v=185","readplus5.js?v=185","readplus6.js?v=185","readplus7.js?v=185","readplus8.js?v=185","readplus9.js?v=185","readplus10.js?v=185","whyplus.js?v=185","calctips.js?v=185","math.js?v=185","guidesplit.js?v=185", "yomi.js?v=185", "qrcode.js?v=185","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

