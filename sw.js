/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v231";
const FILES = ["./","index.html","data.js?v=231","visuals.js?v=231","glossary.js?v=231","terms.js?v=231","terms2.js?v=231","terms3.js?v=231","terms4.js?v=231","terms5.js?v=231","terms6.js?v=231","dbterms.js?v=231","easy.js?v=231","usage.js?v=231","lessons2.js?v=231","guide.js?v=231","questions.js?v=231","distinguish.js?v=231","distinguish2.js?v=231","distinguish3.js?v=231","distinguish4.js?v=231","distinguish5.js?v=231","distinguish6.js?v=231","distinguish7.js?v=231","distinguish8.js?v=231","distinguish9.js?v=231","distinguish10.js?v=231","distinguish11.js?v=231","distinguish12.js?v=231","distinguish13.js?v=231","distinguish14.js?v=231","distinguish15.js?v=231","distinguish16.js?v=231","termsgame.js?v=231","diffix.js?v=231","qtypes.js?v=231","qtypes2.js?v=231","qtypes3.js?v=231","whynotes.js?v=231","balance.js?v=231","app.js?v=231","extras.js?v=231","learn.js?v=231","layout.js?v=231","reference.js?v=231","polish.js?v=231","learn2.js?v=231","polish2.js?v=231","motivation.js?v=231","beginner.js?v=231","firststeps.js?v=231","simplify.js?v=231","custom.js?v=231","features.js?v=231","features2.js?v=231","game2.js?v=231","body.js?v=231","summary.js?v=231","understand.js?v=231","origin.js?v=231","whygame.js?v=231","qtypes4.js?v=231", "qtypes6.js?v=231","play.js?v=231","formula.js?v=231","roadmap.js?v=231","patterns.js?v=231","calcbook.js?v=231","gamerank.js?v=231","juice.js?v=231","jump.js?v=231","motion.js?v=231","motion2.js?v=231","motion3.js?v=231","motion4.js?v=231","motion5.js?v=231","motion6.js?v=231","motion7.js?v=231","qpolish.js?v=231","rank.js?v=231","explain.js?v=231","termextra.js?v=231","termjump.js?v=231","menugroups.js?v=231", "newbie.js?v=231", "ipguide.js?v=231", "qmore.js?v=231", "sync.js?v=231", "misses.js?v=231", "altsol.js?v=231", "treefig.js?v=231", "figexplain.js?v=231","calcplus.js?v=231","readplus.js?v=231","readplus2.js?v=231","readplus3.js?v=231","readplus4.js?v=231","readplus5.js?v=231","readplus6.js?v=231","readplus7.js?v=231","readplus8.js?v=231","readplus9.js?v=231","readplus10.js?v=231","readplus11.js?v=231","readplus12.js?v=231","readplus13.js?v=231","readplus14.js?v=231","cbgame.js?v=231","hashtable.js?v=231","whyplus.js?v=231","calctips.js?v=231","math.js?v=231","guidesplit.js?v=231", "yomi.js?v=231", "compare.js?v=231", "qrcode.js?v=231","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

