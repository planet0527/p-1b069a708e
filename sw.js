/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v193";
const FILES = ["./","index.html","data.js?v=193","visuals.js?v=193","glossary.js?v=193","terms.js?v=193","terms2.js?v=193","terms3.js?v=193","terms4.js?v=193","terms5.js?v=193","terms6.js?v=193","dbterms.js?v=193","easy.js?v=193","usage.js?v=193","lessons2.js?v=193","guide.js?v=193","questions.js?v=193","distinguish.js?v=193","qtypes.js?v=193","qtypes2.js?v=193","qtypes3.js?v=193","whynotes.js?v=193","balance.js?v=193","app.js?v=193","extras.js?v=193","learn.js?v=193","layout.js?v=193","reference.js?v=193","polish.js?v=193","learn2.js?v=193","polish2.js?v=193","motivation.js?v=193","beginner.js?v=193","firststeps.js?v=193","simplify.js?v=193","custom.js?v=193","features.js?v=193","features2.js?v=193","game2.js?v=193","body.js?v=193","summary.js?v=193","understand.js?v=193","origin.js?v=193","qtypes4.js?v=193","play.js?v=193","formula.js?v=193","roadmap.js?v=193","patterns.js?v=193","calcbook.js?v=193","gamerank.js?v=193","juice.js?v=193","jump.js?v=193","motion.js?v=193","motion2.js?v=193","motion3.js?v=193","motion4.js?v=193","motion5.js?v=193","motion6.js?v=193","motion7.js?v=193","qpolish.js?v=193","rank.js?v=193","explain.js?v=193","termjump.js?v=193","menugroups.js?v=193", "newbie.js?v=193", "ipguide.js?v=193", "qmore.js?v=193", "sync.js?v=193", "misses.js?v=193", "altsol.js?v=193", "treefig.js?v=193", "figexplain.js?v=193","calcplus.js?v=193","readplus.js?v=193","readplus2.js?v=193","readplus3.js?v=193","readplus4.js?v=193","readplus5.js?v=193","readplus6.js?v=193","readplus7.js?v=193","readplus8.js?v=193","readplus9.js?v=193","readplus10.js?v=193","readplus11.js?v=193","readplus12.js?v=193","readplus13.js?v=193","readplus14.js?v=193","hashtable.js?v=193","whyplus.js?v=193","calctips.js?v=193","math.js?v=193","guidesplit.js?v=193", "yomi.js?v=193", "qrcode.js?v=193","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

