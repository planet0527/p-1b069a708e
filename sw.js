/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v195";
const FILES = ["./","index.html","data.js?v=195","visuals.js?v=195","glossary.js?v=195","terms.js?v=195","terms2.js?v=195","terms3.js?v=195","terms4.js?v=195","terms5.js?v=195","terms6.js?v=195","dbterms.js?v=195","easy.js?v=195","usage.js?v=195","lessons2.js?v=195","guide.js?v=195","questions.js?v=195","distinguish.js?v=195","qtypes.js?v=195","qtypes2.js?v=195","qtypes3.js?v=195","whynotes.js?v=195","balance.js?v=195","app.js?v=195","extras.js?v=195","learn.js?v=195","layout.js?v=195","reference.js?v=195","polish.js?v=195","learn2.js?v=195","polish2.js?v=195","motivation.js?v=195","beginner.js?v=195","firststeps.js?v=195","simplify.js?v=195","custom.js?v=195","features.js?v=195","features2.js?v=195","game2.js?v=195","body.js?v=195","summary.js?v=195","understand.js?v=195","origin.js?v=195","qtypes4.js?v=195","play.js?v=195","formula.js?v=195","roadmap.js?v=195","patterns.js?v=195","calcbook.js?v=195","gamerank.js?v=195","juice.js?v=195","jump.js?v=195","motion.js?v=195","motion2.js?v=195","motion3.js?v=195","motion4.js?v=195","motion5.js?v=195","motion6.js?v=195","motion7.js?v=195","qpolish.js?v=195","rank.js?v=195","explain.js?v=195","termjump.js?v=195","menugroups.js?v=195", "newbie.js?v=195", "ipguide.js?v=195", "qmore.js?v=195", "sync.js?v=195", "misses.js?v=195", "altsol.js?v=195", "treefig.js?v=195", "figexplain.js?v=195","calcplus.js?v=195","readplus.js?v=195","readplus2.js?v=195","readplus3.js?v=195","readplus4.js?v=195","readplus5.js?v=195","readplus6.js?v=195","readplus7.js?v=195","readplus8.js?v=195","readplus9.js?v=195","readplus10.js?v=195","readplus11.js?v=195","readplus12.js?v=195","readplus13.js?v=195","readplus14.js?v=195","hashtable.js?v=195","whyplus.js?v=195","calctips.js?v=195","math.js?v=195","guidesplit.js?v=195", "yomi.js?v=195", "qrcode.js?v=195","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

