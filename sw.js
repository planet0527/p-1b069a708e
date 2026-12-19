/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v230";
const FILES = ["./","index.html","data.js?v=230","visuals.js?v=230","glossary.js?v=230","terms.js?v=230","terms2.js?v=230","terms3.js?v=230","terms4.js?v=230","terms5.js?v=230","terms6.js?v=230","dbterms.js?v=230","easy.js?v=230","usage.js?v=230","lessons2.js?v=230","guide.js?v=230","questions.js?v=230","distinguish.js?v=230","distinguish2.js?v=230","distinguish3.js?v=230","distinguish4.js?v=230","distinguish5.js?v=230","distinguish6.js?v=230","distinguish7.js?v=230","distinguish8.js?v=230","distinguish9.js?v=230","distinguish10.js?v=230","distinguish11.js?v=230","distinguish12.js?v=230","distinguish13.js?v=230","distinguish14.js?v=230","distinguish15.js?v=230","distinguish16.js?v=230","termsgame.js?v=230","diffix.js?v=230","qtypes.js?v=230","qtypes2.js?v=230","qtypes3.js?v=230","whynotes.js?v=230","balance.js?v=230","app.js?v=230","extras.js?v=230","learn.js?v=230","layout.js?v=230","reference.js?v=230","polish.js?v=230","learn2.js?v=230","polish2.js?v=230","motivation.js?v=230","beginner.js?v=230","firststeps.js?v=230","simplify.js?v=230","custom.js?v=230","features.js?v=230","features2.js?v=230","game2.js?v=230","body.js?v=230","summary.js?v=230","understand.js?v=230","origin.js?v=230","whygame.js?v=230","qtypes4.js?v=230","play.js?v=230","formula.js?v=230","roadmap.js?v=230","patterns.js?v=230","calcbook.js?v=230","gamerank.js?v=230","juice.js?v=230","jump.js?v=230","motion.js?v=230","motion2.js?v=230","motion3.js?v=230","motion4.js?v=230","motion5.js?v=230","motion6.js?v=230","motion7.js?v=230","qpolish.js?v=230","rank.js?v=230","explain.js?v=230","termextra.js?v=230","termjump.js?v=230","menugroups.js?v=230", "newbie.js?v=230", "ipguide.js?v=230", "qmore.js?v=230", "sync.js?v=230", "misses.js?v=230", "altsol.js?v=230", "treefig.js?v=230", "figexplain.js?v=230","calcplus.js?v=230","readplus.js?v=230","readplus2.js?v=230","readplus3.js?v=230","readplus4.js?v=230","readplus5.js?v=230","readplus6.js?v=230","readplus7.js?v=230","readplus8.js?v=230","readplus9.js?v=230","readplus10.js?v=230","readplus11.js?v=230","readplus12.js?v=230","readplus13.js?v=230","readplus14.js?v=230","cbgame.js?v=230","hashtable.js?v=230","whyplus.js?v=230","calctips.js?v=230","math.js?v=230","guidesplit.js?v=230", "yomi.js?v=230", "compare.js?v=230", "qrcode.js?v=230","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

