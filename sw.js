/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v220";
const FILES = ["./","index.html","data.js?v=220","visuals.js?v=220","glossary.js?v=220","terms.js?v=220","terms2.js?v=220","terms3.js?v=220","terms4.js?v=220","terms5.js?v=220","terms6.js?v=220","dbterms.js?v=220","easy.js?v=220","usage.js?v=220","lessons2.js?v=220","guide.js?v=220","questions.js?v=220","distinguish.js?v=220","distinguish2.js?v=220","distinguish3.js?v=220","distinguish4.js?v=220","distinguish5.js?v=220","distinguish6.js?v=220","distinguish7.js?v=220","distinguish8.js?v=220","distinguish9.js?v=220","distinguish10.js?v=220","distinguish11.js?v=220","distinguish12.js?v=220","distinguish13.js?v=220","termsgame.js?v=220","diffix.js?v=220","qtypes.js?v=220","qtypes2.js?v=220","qtypes3.js?v=220","whynotes.js?v=220","balance.js?v=220","app.js?v=220","extras.js?v=220","learn.js?v=220","layout.js?v=220","reference.js?v=220","polish.js?v=220","learn2.js?v=220","polish2.js?v=220","motivation.js?v=220","beginner.js?v=220","firststeps.js?v=220","simplify.js?v=220","custom.js?v=220","features.js?v=220","features2.js?v=220","game2.js?v=220","body.js?v=220","summary.js?v=220","understand.js?v=220","origin.js?v=220","whygame.js?v=220","qtypes4.js?v=220","play.js?v=220","formula.js?v=220","roadmap.js?v=220","patterns.js?v=220","calcbook.js?v=220","gamerank.js?v=220","juice.js?v=220","jump.js?v=220","motion.js?v=220","motion2.js?v=220","motion3.js?v=220","motion4.js?v=220","motion5.js?v=220","motion6.js?v=220","motion7.js?v=220","qpolish.js?v=220","rank.js?v=220","explain.js?v=220","termextra.js?v=220","termjump.js?v=220","menugroups.js?v=220", "newbie.js?v=220", "ipguide.js?v=220", "qmore.js?v=220", "sync.js?v=220", "misses.js?v=220", "altsol.js?v=220", "treefig.js?v=220", "figexplain.js?v=220","calcplus.js?v=220","readplus.js?v=220","readplus2.js?v=220","readplus3.js?v=220","readplus4.js?v=220","readplus5.js?v=220","readplus6.js?v=220","readplus7.js?v=220","readplus8.js?v=220","readplus9.js?v=220","readplus10.js?v=220","readplus11.js?v=220","readplus12.js?v=220","readplus13.js?v=220","readplus14.js?v=220","cbgame.js?v=220","hashtable.js?v=220","whyplus.js?v=220","calctips.js?v=220","math.js?v=220","guidesplit.js?v=220", "yomi.js?v=220", "qrcode.js?v=220","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

