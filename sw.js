/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v228";
const FILES = ["./","index.html","data.js?v=228","visuals.js?v=228","glossary.js?v=228","terms.js?v=228","terms2.js?v=228","terms3.js?v=228","terms4.js?v=228","terms5.js?v=228","terms6.js?v=228","dbterms.js?v=228","easy.js?v=228","usage.js?v=228","lessons2.js?v=228","guide.js?v=228","questions.js?v=228","distinguish.js?v=228","distinguish2.js?v=228","distinguish3.js?v=228","distinguish4.js?v=228","distinguish5.js?v=228","distinguish6.js?v=228","distinguish7.js?v=228","distinguish8.js?v=228","distinguish9.js?v=228","distinguish10.js?v=228","distinguish11.js?v=228","distinguish12.js?v=228","distinguish13.js?v=228","distinguish14.js?v=228","distinguish15.js?v=228","distinguish16.js?v=228","termsgame.js?v=228","diffix.js?v=228","qtypes.js?v=228","qtypes2.js?v=228","qtypes3.js?v=228","whynotes.js?v=228","balance.js?v=228","app.js?v=228","extras.js?v=228","learn.js?v=228","layout.js?v=228","reference.js?v=228","polish.js?v=228","learn2.js?v=228","polish2.js?v=228","motivation.js?v=228","beginner.js?v=228","firststeps.js?v=228","simplify.js?v=228","custom.js?v=228","features.js?v=228","features2.js?v=228","game2.js?v=228","body.js?v=228","summary.js?v=228","understand.js?v=228","origin.js?v=228","whygame.js?v=228","qtypes4.js?v=228","play.js?v=228","formula.js?v=228","roadmap.js?v=228","patterns.js?v=228","calcbook.js?v=228","gamerank.js?v=228","juice.js?v=228","jump.js?v=228","motion.js?v=228","motion2.js?v=228","motion3.js?v=228","motion4.js?v=228","motion5.js?v=228","motion6.js?v=228","motion7.js?v=228","qpolish.js?v=228","rank.js?v=228","explain.js?v=228","termextra.js?v=228","termjump.js?v=228","menugroups.js?v=228", "newbie.js?v=228", "ipguide.js?v=228", "qmore.js?v=228", "sync.js?v=228", "misses.js?v=228", "altsol.js?v=228", "treefig.js?v=228", "figexplain.js?v=228","calcplus.js?v=228","readplus.js?v=228","readplus2.js?v=228","readplus3.js?v=228","readplus4.js?v=228","readplus5.js?v=228","readplus6.js?v=228","readplus7.js?v=228","readplus8.js?v=228","readplus9.js?v=228","readplus10.js?v=228","readplus11.js?v=228","readplus12.js?v=228","readplus13.js?v=228","readplus14.js?v=228","cbgame.js?v=228","hashtable.js?v=228","whyplus.js?v=228","calctips.js?v=228","math.js?v=228","guidesplit.js?v=228", "yomi.js?v=228", "qrcode.js?v=228","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

