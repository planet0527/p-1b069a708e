/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v216";
const FILES = ["./","index.html","data.js?v=216","visuals.js?v=216","glossary.js?v=216","terms.js?v=216","terms2.js?v=216","terms3.js?v=216","terms4.js?v=216","terms5.js?v=216","terms6.js?v=216","dbterms.js?v=216","easy.js?v=216","usage.js?v=216","lessons2.js?v=216","guide.js?v=216","questions.js?v=216","distinguish.js?v=216","distinguish2.js?v=216","distinguish3.js?v=216","distinguish4.js?v=216","distinguish5.js?v=216","distinguish6.js?v=216","distinguish7.js?v=216","distinguish8.js?v=216","distinguish9.js?v=216","distinguish10.js?v=216","diffix.js?v=216","qtypes.js?v=216","qtypes2.js?v=216","qtypes3.js?v=216","whynotes.js?v=216","balance.js?v=216","app.js?v=216","extras.js?v=216","learn.js?v=216","layout.js?v=216","reference.js?v=216","polish.js?v=216","learn2.js?v=216","polish2.js?v=216","motivation.js?v=216","beginner.js?v=216","firststeps.js?v=216","simplify.js?v=216","custom.js?v=216","features.js?v=216","features2.js?v=216","game2.js?v=216","body.js?v=216","summary.js?v=216","understand.js?v=216","origin.js?v=216","qtypes4.js?v=216","play.js?v=216","formula.js?v=216","roadmap.js?v=216","patterns.js?v=216","calcbook.js?v=216","gamerank.js?v=216","juice.js?v=216","jump.js?v=216","motion.js?v=216","motion2.js?v=216","motion3.js?v=216","motion4.js?v=216","motion5.js?v=216","motion6.js?v=216","motion7.js?v=216","qpolish.js?v=216","rank.js?v=216","explain.js?v=216","termextra.js?v=216","termjump.js?v=216","menugroups.js?v=216", "newbie.js?v=216", "ipguide.js?v=216", "qmore.js?v=216", "sync.js?v=216", "misses.js?v=216", "altsol.js?v=216", "treefig.js?v=216", "figexplain.js?v=216","calcplus.js?v=216","readplus.js?v=216","readplus2.js?v=216","readplus3.js?v=216","readplus4.js?v=216","readplus5.js?v=216","readplus6.js?v=216","readplus7.js?v=216","readplus8.js?v=216","readplus9.js?v=216","readplus10.js?v=216","readplus11.js?v=216","readplus12.js?v=216","readplus13.js?v=216","readplus14.js?v=216","hashtable.js?v=216","whyplus.js?v=216","calctips.js?v=216","math.js?v=216","guidesplit.js?v=216", "yomi.js?v=216", "qrcode.js?v=216","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

