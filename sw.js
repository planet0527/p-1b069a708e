/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v191";
const FILES = ["./","index.html","data.js?v=191","visuals.js?v=191","glossary.js?v=191","terms.js?v=191","terms2.js?v=191","terms3.js?v=191","terms4.js?v=191","terms5.js?v=191","terms6.js?v=191","dbterms.js?v=191","easy.js?v=191","usage.js?v=191","lessons2.js?v=191","guide.js?v=191","questions.js?v=191","distinguish.js?v=191","qtypes.js?v=191","qtypes2.js?v=191","qtypes3.js?v=191","whynotes.js?v=191","balance.js?v=191","app.js?v=191","extras.js?v=191","learn.js?v=191","layout.js?v=191","reference.js?v=191","polish.js?v=191","learn2.js?v=191","polish2.js?v=191","motivation.js?v=191","beginner.js?v=191","firststeps.js?v=191","simplify.js?v=191","custom.js?v=191","features.js?v=191","features2.js?v=191","game2.js?v=191","body.js?v=191","summary.js?v=191","understand.js?v=191","origin.js?v=191","qtypes4.js?v=191","play.js?v=191","formula.js?v=191","roadmap.js?v=191","patterns.js?v=191","calcbook.js?v=191","gamerank.js?v=191","juice.js?v=191","jump.js?v=191","motion.js?v=191","motion2.js?v=191","motion3.js?v=191","motion4.js?v=191","motion5.js?v=191","motion6.js?v=191","motion7.js?v=191","qpolish.js?v=191","rank.js?v=191","explain.js?v=191","termjump.js?v=191","menugroups.js?v=191", "newbie.js?v=191", "ipguide.js?v=191", "qmore.js?v=191", "sync.js?v=191", "misses.js?v=191", "altsol.js?v=191", "treefig.js?v=191", "figexplain.js?v=191","calcplus.js?v=191","readplus.js?v=191","readplus2.js?v=191","readplus3.js?v=191","readplus4.js?v=191","readplus5.js?v=191","readplus6.js?v=191","readplus7.js?v=191","readplus8.js?v=191","readplus9.js?v=191","readplus10.js?v=191","readplus11.js?v=191","readplus12.js?v=191","readplus13.js?v=191","readplus14.js?v=191","hashtable.js?v=191","whyplus.js?v=191","calctips.js?v=191","math.js?v=191","guidesplit.js?v=191", "yomi.js?v=191", "qrcode.js?v=191","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

