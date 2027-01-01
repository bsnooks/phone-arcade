// The build adds CACHE and ASSETS. Cache only the arcade, never account or sign-in URLs.
const scope = self.registration.scope
const urls = new Set(ASSETS.map((path) => new URL(path === 'index.html' ? './' : path, scope).href))
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(
          [...urls].map((url) => new Request(url, { cache: 'reload', credentials: 'same-origin' })),
        ),
      ),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        // A preview can share this host with an arcade at a different path.
        if (!key.startsWith('adriana-') || key === CACHE) continue
        if (await caches.match(scope, { cacheName: key, ignoreVary: true })) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  if (url.href === scope + 'index.html') url.pathname = new URL(scope).pathname
  if (!urls.has(url.href)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      return (await cache.match(url.href, { ignoreVary: true })) || fetch(event.request)
    })(),
  )
})
