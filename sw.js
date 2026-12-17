/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v187";
const FILES = ["./","index.html","data.js?v=187","visuals.js?v=187","glossary.js?v=187","terms.js?v=187","terms2.js?v=187","terms3.js?v=187","terms4.js?v=187","terms5.js?v=187","terms6.js?v=187","dbterms.js?v=187","easy.js?v=187","usage.js?v=187","lessons2.js?v=187","guide.js?v=187","questions.js?v=187","distinguish.js?v=187","qtypes.js?v=187","qtypes2.js?v=187","qtypes3.js?v=187","whynotes.js?v=187","balance.js?v=187","app.js?v=187","extras.js?v=187","learn.js?v=187","layout.js?v=187","reference.js?v=187","polish.js?v=187","learn2.js?v=187","polish2.js?v=187","motivation.js?v=187","beginner.js?v=187","firststeps.js?v=187","simplify.js?v=187","custom.js?v=187","features.js?v=187","features2.js?v=187","game2.js?v=187","body.js?v=187","summary.js?v=187","understand.js?v=187","origin.js?v=187","qtypes4.js?v=187","play.js?v=187","formula.js?v=187","roadmap.js?v=187","patterns.js?v=187","calcbook.js?v=187","gamerank.js?v=187","juice.js?v=187","jump.js?v=187","motion.js?v=187","motion2.js?v=187","motion3.js?v=187","motion4.js?v=187","motion5.js?v=187","motion6.js?v=187","motion7.js?v=187","qpolish.js?v=187","rank.js?v=187","explain.js?v=187","termjump.js?v=187","menugroups.js?v=187", "newbie.js?v=187", "ipguide.js?v=187", "qmore.js?v=187", "sync.js?v=187", "misses.js?v=187", "altsol.js?v=187", "treefig.js?v=187", "figexplain.js?v=187","calcplus.js?v=187","readplus.js?v=187","readplus2.js?v=187","readplus3.js?v=187","readplus4.js?v=187","readplus5.js?v=187","readplus6.js?v=187","readplus7.js?v=187","readplus8.js?v=187","readplus9.js?v=187","readplus10.js?v=187","readplus11.js?v=187","readplus12.js?v=187","whyplus.js?v=187","calctips.js?v=187","math.js?v=187","guidesplit.js?v=187", "yomi.js?v=187", "qrcode.js?v=187","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

