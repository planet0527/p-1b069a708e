/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v197";
const FILES = ["./","index.html","data.js?v=197","visuals.js?v=197","glossary.js?v=197","terms.js?v=197","terms2.js?v=197","terms3.js?v=197","terms4.js?v=197","terms5.js?v=197","terms6.js?v=197","dbterms.js?v=197","easy.js?v=197","usage.js?v=197","lessons2.js?v=197","guide.js?v=197","questions.js?v=197","distinguish.js?v=197","qtypes.js?v=197","qtypes2.js?v=197","qtypes3.js?v=197","whynotes.js?v=197","balance.js?v=197","app.js?v=197","extras.js?v=197","learn.js?v=197","layout.js?v=197","reference.js?v=197","polish.js?v=197","learn2.js?v=197","polish2.js?v=197","motivation.js?v=197","beginner.js?v=197","firststeps.js?v=197","simplify.js?v=197","custom.js?v=197","features.js?v=197","features2.js?v=197","game2.js?v=197","body.js?v=197","summary.js?v=197","understand.js?v=197","origin.js?v=197","qtypes4.js?v=197","play.js?v=197","formula.js?v=197","roadmap.js?v=197","patterns.js?v=197","calcbook.js?v=197","gamerank.js?v=197","juice.js?v=197","jump.js?v=197","motion.js?v=197","motion2.js?v=197","motion3.js?v=197","motion4.js?v=197","motion5.js?v=197","motion6.js?v=197","motion7.js?v=197","qpolish.js?v=197","rank.js?v=197","explain.js?v=197","termjump.js?v=197","menugroups.js?v=197", "newbie.js?v=197", "ipguide.js?v=197", "qmore.js?v=197", "sync.js?v=197", "misses.js?v=197", "altsol.js?v=197", "treefig.js?v=197", "figexplain.js?v=197","calcplus.js?v=197","readplus.js?v=197","readplus2.js?v=197","readplus3.js?v=197","readplus4.js?v=197","readplus5.js?v=197","readplus6.js?v=197","readplus7.js?v=197","readplus8.js?v=197","readplus9.js?v=197","readplus10.js?v=197","readplus11.js?v=197","readplus12.js?v=197","readplus13.js?v=197","readplus14.js?v=197","hashtable.js?v=197","whyplus.js?v=197","calctips.js?v=197","math.js?v=197","guidesplit.js?v=197", "yomi.js?v=197", "qrcode.js?v=197","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

