/* このアプリのファイルだけを保存し、ほかのアプリのキャッシュを保護する。 */
const PREFIX = "kamokuA-p-1b069a708e-";
const CACHE = PREFIX + "v122";
const FILES = ["./","index.html","data.js?v=122","visuals.js?v=122","glossary.js?v=122","terms.js?v=122","terms2.js?v=122","terms3.js?v=122","dbterms.js?v=122","easy.js?v=122","usage.js?v=122","lessons2.js?v=122","guide.js?v=122","questions.js?v=122","distinguish.js?v=122","qtypes.js?v=122","qtypes2.js?v=122","qtypes3.js?v=122","whynotes.js?v=122","balance.js?v=122","app.js?v=122","extras.js?v=122","learn.js?v=122","layout.js?v=122","reference.js?v=122","polish.js?v=122","learn2.js?v=122","polish2.js?v=122","motivation.js?v=122","beginner.js?v=122","firststeps.js?v=122","simplify.js?v=122","custom.js?v=122","features.js?v=122","features2.js?v=122","game2.js?v=122","body.js?v=122","summary.js?v=122","understand.js?v=122","origin.js?v=122","qtypes4.js?v=122","play.js?v=122","gamerank.js?v=122","juice.js?v=122","jump.js?v=122","motion.js?v=122","motion2.js?v=122","motion3.js?v=122","motion4.js?v=122","motion5.js?v=122","motion6.js?v=122","motion7.js?v=122","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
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

