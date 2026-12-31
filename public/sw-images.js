/* Lightweight Cache-First Service Worker strictly for same-origin images.
 * Never intercepts /api/* or HTML navigation requests. */
const CACHE_NAME = 'prakriti-img-v2';
const MAX_CACHED_IMAGES = 80;
const IMG_EXT_RE = /\.(webp|avif|jpe?g|png|svg)$/i;

function isCacheableImageRequest(request) {
  if (request.method !== 'GET') return false;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return false;
  }
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith('/api/')) {
    return false;
  }
  return (
    url.pathname.startsWith('/src/assets/images/') ||
    (url.pathname.startsWith('/assets/') && IMG_EXT_RE.test(url.pathname))
  );
}

async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_CACHED_IMAGES) return;
  const excess = keys.length - MAX_CACHED_IMAGES;
  for (let i = 0; i < excess; i += 1) {
    await cache.delete(keys[i]);
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('prakriti-img-') && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (!isCacheableImageRequest(event.request)) return;

  // Ignore transient retry query strings when checking CacheStorage so offline hits work cleanly
  const reqUrl = new URL(event.request.url);
  const cleanUrl = `${reqUrl.origin}${reqUrl.pathname}`;
  const cacheKey = new Request(cleanUrl, { method: 'GET' });

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(cacheKey, { ignoreVary: true });
      if (cached) {
        return cached;
      }
      const response = await fetch(event.request);
      if (response && response.status === 200 && response.type === 'basic') {
        const clone = response.clone();
        event.waitUntil(
          cache
            .put(cacheKey, clone)
            .then(() => trimCache(cache))
            .catch(() => undefined)
        );
      }
      return response;
    })
  );
});
