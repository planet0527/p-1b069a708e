/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v190";
const FILES = ["./","index.html","data.js?v=190","visuals.js?v=190","glossary.js?v=190","terms.js?v=190","terms2.js?v=190","terms3.js?v=190","terms4.js?v=190","terms5.js?v=190","terms6.js?v=190","dbterms.js?v=190","easy.js?v=190","usage.js?v=190","lessons2.js?v=190","guide.js?v=190","questions.js?v=190","distinguish.js?v=190","qtypes.js?v=190","qtypes2.js?v=190","qtypes3.js?v=190","whynotes.js?v=190","balance.js?v=190","app.js?v=190","extras.js?v=190","learn.js?v=190","layout.js?v=190","reference.js?v=190","polish.js?v=190","learn2.js?v=190","polish2.js?v=190","motivation.js?v=190","beginner.js?v=190","firststeps.js?v=190","simplify.js?v=190","custom.js?v=190","features.js?v=190","features2.js?v=190","game2.js?v=190","body.js?v=190","summary.js?v=190","understand.js?v=190","origin.js?v=190","qtypes4.js?v=190","play.js?v=190","formula.js?v=190","roadmap.js?v=190","patterns.js?v=190","calcbook.js?v=190","gamerank.js?v=190","juice.js?v=190","jump.js?v=190","motion.js?v=190","motion2.js?v=190","motion3.js?v=190","motion4.js?v=190","motion5.js?v=190","motion6.js?v=190","motion7.js?v=190","qpolish.js?v=190","rank.js?v=190","explain.js?v=190","termjump.js?v=190","menugroups.js?v=190", "newbie.js?v=190", "ipguide.js?v=190", "qmore.js?v=190", "sync.js?v=190", "misses.js?v=190", "altsol.js?v=190", "treefig.js?v=190", "figexplain.js?v=190","calcplus.js?v=190","readplus.js?v=190","readplus2.js?v=190","readplus3.js?v=190","readplus4.js?v=190","readplus5.js?v=190","readplus6.js?v=190","readplus7.js?v=190","readplus8.js?v=190","readplus9.js?v=190","readplus10.js?v=190","readplus11.js?v=190","readplus12.js?v=190","readplus13.js?v=190","readplus14.js?v=190","hashtable.js?v=190","whyplus.js?v=190","calctips.js?v=190","math.js?v=190","guidesplit.js?v=190", "yomi.js?v=190", "qrcode.js?v=190","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

