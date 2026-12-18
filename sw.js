/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v199";
const FILES = ["./","index.html","data.js?v=199","visuals.js?v=199","glossary.js?v=199","terms.js?v=199","terms2.js?v=199","terms3.js?v=199","terms4.js?v=199","terms5.js?v=199","terms6.js?v=199","dbterms.js?v=199","easy.js?v=199","usage.js?v=199","lessons2.js?v=199","guide.js?v=199","questions.js?v=199","distinguish.js?v=199","distinguish2.js?v=199","distinguish3.js?v=199","qtypes.js?v=199","qtypes2.js?v=199","qtypes3.js?v=199","whynotes.js?v=199","balance.js?v=199","app.js?v=199","extras.js?v=199","learn.js?v=199","layout.js?v=199","reference.js?v=199","polish.js?v=199","learn2.js?v=199","polish2.js?v=199","motivation.js?v=199","beginner.js?v=199","firststeps.js?v=199","simplify.js?v=199","custom.js?v=199","features.js?v=199","features2.js?v=199","game2.js?v=199","body.js?v=199","summary.js?v=199","understand.js?v=199","origin.js?v=199","qtypes4.js?v=199","play.js?v=199","formula.js?v=199","roadmap.js?v=199","patterns.js?v=199","calcbook.js?v=199","gamerank.js?v=199","juice.js?v=199","jump.js?v=199","motion.js?v=199","motion2.js?v=199","motion3.js?v=199","motion4.js?v=199","motion5.js?v=199","motion6.js?v=199","motion7.js?v=199","qpolish.js?v=199","rank.js?v=199","explain.js?v=199","termjump.js?v=199","menugroups.js?v=199", "newbie.js?v=199", "ipguide.js?v=199", "qmore.js?v=199", "sync.js?v=199", "misses.js?v=199", "altsol.js?v=199", "treefig.js?v=199", "figexplain.js?v=199","calcplus.js?v=199","readplus.js?v=199","readplus2.js?v=199","readplus3.js?v=199","readplus4.js?v=199","readplus5.js?v=199","readplus6.js?v=199","readplus7.js?v=199","readplus8.js?v=199","readplus9.js?v=199","readplus10.js?v=199","readplus11.js?v=199","readplus12.js?v=199","readplus13.js?v=199","readplus14.js?v=199","hashtable.js?v=199","whyplus.js?v=199","calctips.js?v=199","math.js?v=199","guidesplit.js?v=199", "yomi.js?v=199", "qrcode.js?v=199","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

