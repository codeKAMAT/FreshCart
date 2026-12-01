/* FreshCart service worker — makes the prototype open and work offline.
 *  - App shell + product images are precached on install.
 *  - Hashed build assets (/_next/static) are cache-first (immutable).
 *  - Pages are network-first with a 3s timeout, falling back to cache, so an
 *    interrupted shopper on a flaky connection still gets her basket back.
 */
const VERSION = "fc-v1";
const SCOPE = new URL(self.registration.scope).pathname; // "/" or "/<basePath>/"
const SHELL = ["", "checkout/", "system/", "manifest.webmanifest", "icons/icon-192.png"].map((p) => SCOPE + p);
const IMAGES = [
  "avocado", "banana", "milk", "egg", "bread", "tomato", "strawberry", "chicken",
  "cheese", "greens", "lemon", "croissant", "cart", "truck", "party", "card",
].map((n) => `${SCOPE}img/${n}.png`);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll([...SHELL, ...IMAGES]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Immutable, content-hashed assets and images: cache-first.
  if (url.pathname.includes("/_next/static/") || url.pathname.includes("/img/") || url.pathname.includes("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(request, copy));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages and RSC payloads: network-first, fall back to cache when offline/slow.
  event.respondWith(
    Promise.race([fetch(request), timeout(3000)])
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(request, copy));
        return res;
      })
      .catch(() =>
        caches
          .match(request, { ignoreSearch: true })
          .then((hit) => hit || caches.match(SCOPE + "checkout/")),
      ),
  );
});
