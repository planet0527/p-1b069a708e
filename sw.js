/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v189";
const FILES = ["./","index.html","data.js?v=189","visuals.js?v=189","glossary.js?v=189","terms.js?v=189","terms2.js?v=189","terms3.js?v=189","terms4.js?v=189","terms5.js?v=189","terms6.js?v=189","dbterms.js?v=189","easy.js?v=189","usage.js?v=189","lessons2.js?v=189","guide.js?v=189","questions.js?v=189","distinguish.js?v=189","qtypes.js?v=189","qtypes2.js?v=189","qtypes3.js?v=189","whynotes.js?v=189","balance.js?v=189","app.js?v=189","extras.js?v=189","learn.js?v=189","layout.js?v=189","reference.js?v=189","polish.js?v=189","learn2.js?v=189","polish2.js?v=189","motivation.js?v=189","beginner.js?v=189","firststeps.js?v=189","simplify.js?v=189","custom.js?v=189","features.js?v=189","features2.js?v=189","game2.js?v=189","body.js?v=189","summary.js?v=189","understand.js?v=189","origin.js?v=189","qtypes4.js?v=189","play.js?v=189","formula.js?v=189","roadmap.js?v=189","patterns.js?v=189","calcbook.js?v=189","gamerank.js?v=189","juice.js?v=189","jump.js?v=189","motion.js?v=189","motion2.js?v=189","motion3.js?v=189","motion4.js?v=189","motion5.js?v=189","motion6.js?v=189","motion7.js?v=189","qpolish.js?v=189","rank.js?v=189","explain.js?v=189","termjump.js?v=189","menugroups.js?v=189", "newbie.js?v=189", "ipguide.js?v=189", "qmore.js?v=189", "sync.js?v=189", "misses.js?v=189", "altsol.js?v=189", "treefig.js?v=189", "figexplain.js?v=189","calcplus.js?v=189","readplus.js?v=189","readplus2.js?v=189","readplus3.js?v=189","readplus4.js?v=189","readplus5.js?v=189","readplus6.js?v=189","readplus7.js?v=189","readplus8.js?v=189","readplus9.js?v=189","readplus10.js?v=189","readplus11.js?v=189","readplus12.js?v=189","readplus13.js?v=189","hashtable.js?v=189","whyplus.js?v=189","calctips.js?v=189","math.js?v=189","guidesplit.js?v=189", "yomi.js?v=189", "qrcode.js?v=189","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

