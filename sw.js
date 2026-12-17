/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v188";
const FILES = ["./","index.html","data.js?v=188","visuals.js?v=188","glossary.js?v=188","terms.js?v=188","terms2.js?v=188","terms3.js?v=188","terms4.js?v=188","terms5.js?v=188","terms6.js?v=188","dbterms.js?v=188","easy.js?v=188","usage.js?v=188","lessons2.js?v=188","guide.js?v=188","questions.js?v=188","distinguish.js?v=188","qtypes.js?v=188","qtypes2.js?v=188","qtypes3.js?v=188","whynotes.js?v=188","balance.js?v=188","app.js?v=188","extras.js?v=188","learn.js?v=188","layout.js?v=188","reference.js?v=188","polish.js?v=188","learn2.js?v=188","polish2.js?v=188","motivation.js?v=188","beginner.js?v=188","firststeps.js?v=188","simplify.js?v=188","custom.js?v=188","features.js?v=188","features2.js?v=188","game2.js?v=188","body.js?v=188","summary.js?v=188","understand.js?v=188","origin.js?v=188","qtypes4.js?v=188","play.js?v=188","formula.js?v=188","roadmap.js?v=188","patterns.js?v=188","calcbook.js?v=188","gamerank.js?v=188","juice.js?v=188","jump.js?v=188","motion.js?v=188","motion2.js?v=188","motion3.js?v=188","motion4.js?v=188","motion5.js?v=188","motion6.js?v=188","motion7.js?v=188","qpolish.js?v=188","rank.js?v=188","explain.js?v=188","termjump.js?v=188","menugroups.js?v=188", "newbie.js?v=188", "ipguide.js?v=188", "qmore.js?v=188", "sync.js?v=188", "misses.js?v=188", "altsol.js?v=188", "treefig.js?v=188", "figexplain.js?v=188","calcplus.js?v=188","readplus.js?v=188","readplus2.js?v=188","readplus3.js?v=188","readplus4.js?v=188","readplus5.js?v=188","readplus6.js?v=188","readplus7.js?v=188","readplus8.js?v=188","readplus9.js?v=188","readplus10.js?v=188","readplus11.js?v=188","readplus12.js?v=188","hashtable.js?v=188","whyplus.js?v=188","calctips.js?v=188","math.js?v=188","guidesplit.js?v=188", "yomi.js?v=188", "qrcode.js?v=188","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

