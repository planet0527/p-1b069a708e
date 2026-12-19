/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v215";
const FILES = ["./","index.html","data.js?v=215","visuals.js?v=215","glossary.js?v=215","terms.js?v=215","terms2.js?v=215","terms3.js?v=215","terms4.js?v=215","terms5.js?v=215","terms6.js?v=215","dbterms.js?v=215","easy.js?v=215","usage.js?v=215","lessons2.js?v=215","guide.js?v=215","questions.js?v=215","distinguish.js?v=215","distinguish2.js?v=215","distinguish3.js?v=215","distinguish4.js?v=215","distinguish5.js?v=215","distinguish6.js?v=215","distinguish7.js?v=215","distinguish8.js?v=215","distinguish9.js?v=215","diffix.js?v=215","qtypes.js?v=215","qtypes2.js?v=215","qtypes3.js?v=215","whynotes.js?v=215","balance.js?v=215","app.js?v=215","extras.js?v=215","learn.js?v=215","layout.js?v=215","reference.js?v=215","polish.js?v=215","learn2.js?v=215","polish2.js?v=215","motivation.js?v=215","beginner.js?v=215","firststeps.js?v=215","simplify.js?v=215","custom.js?v=215","features.js?v=215","features2.js?v=215","game2.js?v=215","body.js?v=215","summary.js?v=215","understand.js?v=215","origin.js?v=215","qtypes4.js?v=215","play.js?v=215","formula.js?v=215","roadmap.js?v=215","patterns.js?v=215","calcbook.js?v=215","gamerank.js?v=215","juice.js?v=215","jump.js?v=215","motion.js?v=215","motion2.js?v=215","motion3.js?v=215","motion4.js?v=215","motion5.js?v=215","motion6.js?v=215","motion7.js?v=215","qpolish.js?v=215","rank.js?v=215","explain.js?v=215","termextra.js?v=215","termjump.js?v=215","menugroups.js?v=215", "newbie.js?v=215", "ipguide.js?v=215", "qmore.js?v=215", "sync.js?v=215", "misses.js?v=215", "altsol.js?v=215", "treefig.js?v=215", "figexplain.js?v=215","calcplus.js?v=215","readplus.js?v=215","readplus2.js?v=215","readplus3.js?v=215","readplus4.js?v=215","readplus5.js?v=215","readplus6.js?v=215","readplus7.js?v=215","readplus8.js?v=215","readplus9.js?v=215","readplus10.js?v=215","readplus11.js?v=215","readplus12.js?v=215","readplus13.js?v=215","readplus14.js?v=215","hashtable.js?v=215","whyplus.js?v=215","calctips.js?v=215","math.js?v=215","guidesplit.js?v=215", "yomi.js?v=215", "qrcode.js?v=215","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

