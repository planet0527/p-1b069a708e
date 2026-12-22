/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v233";
const FILES = ["./","index.html","data.js?v=233","visuals.js?v=233","glossary.js?v=233","terms.js?v=233","terms2.js?v=233","terms3.js?v=233","terms4.js?v=233","terms5.js?v=233","terms6.js?v=233","dbterms.js?v=233","easy.js?v=233","usage.js?v=233","lessons2.js?v=233","guide.js?v=233","questions.js?v=233","distinguish.js?v=233","distinguish2.js?v=233","distinguish3.js?v=233","distinguish4.js?v=233","distinguish5.js?v=233","distinguish6.js?v=233","distinguish7.js?v=233","distinguish8.js?v=233","distinguish9.js?v=233","distinguish10.js?v=233","distinguish11.js?v=233","distinguish12.js?v=233","distinguish13.js?v=233","distinguish14.js?v=233","distinguish15.js?v=233","distinguish16.js?v=233","termsgame.js?v=233","diffix.js?v=233","qtypes.js?v=233","qtypes2.js?v=233","qtypes3.js?v=233","whynotes.js?v=233","balance.js?v=233","app.js?v=233","extras.js?v=233","learn.js?v=233","layout.js?v=233","reference.js?v=233","polish.js?v=233","learn2.js?v=233","polish2.js?v=233","motivation.js?v=233","beginner.js?v=233","firststeps.js?v=233","simplify.js?v=233","custom.js?v=233","features.js?v=233","features2.js?v=233","game2.js?v=233","body.js?v=233","summary.js?v=233","understand.js?v=233","origin.js?v=233","whygame.js?v=233","qtypes4.js?v=233", "qtypes6.js?v=233","play.js?v=233","formula.js?v=233","roadmap.js?v=233","patterns.js?v=233","calcbook.js?v=233","gamerank.js?v=233","juice.js?v=233","jump.js?v=233","motion.js?v=233","motion2.js?v=233","motion3.js?v=233","motion4.js?v=233","motion5.js?v=233","motion6.js?v=233","motion7.js?v=233","qpolish.js?v=233","rank.js?v=233","explain.js?v=233","termextra.js?v=233","termjump.js?v=233","menugroups.js?v=233", "newbie.js?v=233", "ipguide.js?v=233", "qmore.js?v=233", "sync.js?v=233", "misses.js?v=233", "altsol.js?v=233", "treefig.js?v=233", "figexplain.js?v=233","calcplus.js?v=233","readplus.js?v=233","readplus2.js?v=233","readplus3.js?v=233","readplus4.js?v=233","readplus5.js?v=233","readplus6.js?v=233","readplus7.js?v=233","readplus8.js?v=233","readplus9.js?v=233","readplus10.js?v=233","readplus11.js?v=233","readplus12.js?v=233","readplus13.js?v=233","readplus14.js?v=233","cbgame.js?v=233","hashtable.js?v=233","whyplus.js?v=233","calctips.js?v=233","math.js?v=233", "mathplus.js?v=233", "mathplus2.js?v=233","guidesplit.js?v=233", "acrwords.js?v=233", "yomi.js?v=233", "compare.js?v=233", "qguide.js?v=233", "qrcode.js?v=233","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

