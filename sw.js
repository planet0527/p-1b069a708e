/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v208";
const FILES = ["./","index.html","data.js?v=208","visuals.js?v=208","glossary.js?v=208","terms.js?v=208","terms2.js?v=208","terms3.js?v=208","terms4.js?v=208","terms5.js?v=208","terms6.js?v=208","dbterms.js?v=208","easy.js?v=208","usage.js?v=208","lessons2.js?v=208","guide.js?v=208","questions.js?v=208","distinguish.js?v=208","distinguish2.js?v=208","distinguish3.js?v=208","distinguish4.js?v=208","diffix.js?v=208","qtypes.js?v=208","qtypes2.js?v=208","qtypes3.js?v=208","whynotes.js?v=208","balance.js?v=208","app.js?v=208","extras.js?v=208","learn.js?v=208","layout.js?v=208","reference.js?v=208","polish.js?v=208","learn2.js?v=208","polish2.js?v=208","motivation.js?v=208","beginner.js?v=208","firststeps.js?v=208","simplify.js?v=208","custom.js?v=208","features.js?v=208","features2.js?v=208","game2.js?v=208","body.js?v=208","summary.js?v=208","understand.js?v=208","origin.js?v=208","qtypes4.js?v=208","play.js?v=208","formula.js?v=208","roadmap.js?v=208","patterns.js?v=208","calcbook.js?v=208","gamerank.js?v=208","juice.js?v=208","jump.js?v=208","motion.js?v=208","motion2.js?v=208","motion3.js?v=208","motion4.js?v=208","motion5.js?v=208","motion6.js?v=208","motion7.js?v=208","qpolish.js?v=208","rank.js?v=208","explain.js?v=208","termjump.js?v=208","menugroups.js?v=208", "newbie.js?v=208", "ipguide.js?v=208", "qmore.js?v=208", "sync.js?v=208", "misses.js?v=208", "altsol.js?v=208", "treefig.js?v=208", "figexplain.js?v=208","calcplus.js?v=208","readplus.js?v=208","readplus2.js?v=208","readplus3.js?v=208","readplus4.js?v=208","readplus5.js?v=208","readplus6.js?v=208","readplus7.js?v=208","readplus8.js?v=208","readplus9.js?v=208","readplus10.js?v=208","readplus11.js?v=208","readplus12.js?v=208","readplus13.js?v=208","readplus14.js?v=208","hashtable.js?v=208","whyplus.js?v=208","calctips.js?v=208","math.js?v=208","guidesplit.js?v=208", "yomi.js?v=208", "qrcode.js?v=208","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

