/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v227";
const FILES = ["./","index.html","data.js?v=227","visuals.js?v=227","glossary.js?v=227","terms.js?v=227","terms2.js?v=227","terms3.js?v=227","terms4.js?v=227","terms5.js?v=227","terms6.js?v=227","dbterms.js?v=227","easy.js?v=227","usage.js?v=227","lessons2.js?v=227","guide.js?v=227","questions.js?v=227","distinguish.js?v=227","distinguish2.js?v=227","distinguish3.js?v=227","distinguish4.js?v=227","distinguish5.js?v=227","distinguish6.js?v=227","distinguish7.js?v=227","distinguish8.js?v=227","distinguish9.js?v=227","distinguish10.js?v=227","distinguish11.js?v=227","distinguish12.js?v=227","distinguish13.js?v=227","distinguish14.js?v=227","distinguish15.js?v=227","distinguish16.js?v=227","termsgame.js?v=227","diffix.js?v=227","qtypes.js?v=227","qtypes2.js?v=227","qtypes3.js?v=227","whynotes.js?v=227","balance.js?v=227","app.js?v=227","extras.js?v=227","learn.js?v=227","layout.js?v=227","reference.js?v=227","polish.js?v=227","learn2.js?v=227","polish2.js?v=227","motivation.js?v=227","beginner.js?v=227","firststeps.js?v=227","simplify.js?v=227","custom.js?v=227","features.js?v=227","features2.js?v=227","game2.js?v=227","body.js?v=227","summary.js?v=227","understand.js?v=227","origin.js?v=227","whygame.js?v=227","qtypes4.js?v=227","play.js?v=227","formula.js?v=227","roadmap.js?v=227","patterns.js?v=227","calcbook.js?v=227","gamerank.js?v=227","juice.js?v=227","jump.js?v=227","motion.js?v=227","motion2.js?v=227","motion3.js?v=227","motion4.js?v=227","motion5.js?v=227","motion6.js?v=227","motion7.js?v=227","qpolish.js?v=227","rank.js?v=227","explain.js?v=227","termextra.js?v=227","termjump.js?v=227","menugroups.js?v=227", "newbie.js?v=227", "ipguide.js?v=227", "qmore.js?v=227", "sync.js?v=227", "misses.js?v=227", "altsol.js?v=227", "treefig.js?v=227", "figexplain.js?v=227","calcplus.js?v=227","readplus.js?v=227","readplus2.js?v=227","readplus3.js?v=227","readplus4.js?v=227","readplus5.js?v=227","readplus6.js?v=227","readplus7.js?v=227","readplus8.js?v=227","readplus9.js?v=227","readplus10.js?v=227","readplus11.js?v=227","readplus12.js?v=227","readplus13.js?v=227","readplus14.js?v=227","cbgame.js?v=227","hashtable.js?v=227","whyplus.js?v=227","calctips.js?v=227","math.js?v=227","guidesplit.js?v=227", "yomi.js?v=227", "qrcode.js?v=227","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

