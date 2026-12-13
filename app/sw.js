// Vite supplies a revision and its exact set of immutable assets in production.
const CACHE_NAME = self.canaryBuild?.cache ?? 'canary-site-dev'
const APP_PAGE = './app/index.html'
const pages = ['./index.html', APP_PAGE, './spoken-token/index.html']
const staticFiles = [
  ...pages, './manifest.json', './theme-init.js?v=3', './sw-register.js?v=' + (self.canaryBuild?.cache ?? '2'),
  './favicon.svg', './icon-192.png', './icon-512.png',
  ...(self.canaryBuild?.assets ?? []),
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(staticFiles)))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key === 'canary-v1' || (key.startsWith('canary-site-') && key !== CACHE_NAME)) {
        await caches.delete(key)
      }
    }
    await self.clients.claim()
  })())
})

// Keep public information, the app and the calculator separate even offline.
// Only the known public documents and their built assets go into this cache.
const scope = self.registration.scope
self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const cached = url => caches.open(CACHE_NAME).then(cache => cache.match(url))
  const path = request.url.slice(scope.length).split('?')[0]
  if (request.mode === 'navigate') {
    const documentPath = path.endsWith('/') || !path ? path + 'index.html' : path
    if (!pages.includes('./' + documentPath)) return
    event.respondWith(fetch(request).catch(() => cached(new URL(documentPath, scope))))
  } else if (path.startsWith('assets/')) {
    // Match the same URL-only request used by addAll. Module fetches can
    // otherwise miss an immutable asset when the server varies on Origin.
    event.respondWith(cached(request.url).then(response => response || fetch(request)))
  } else {
    event.respondWith(fetch(request).catch(() => cached(request.url)))
  }
})

// Push notification handler — wakes the SW when push server sends a message
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {}
  const title = data.title || 'CANARY Alert'
  const options = {
    body: data.body || 'Something needs your attention.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: data.tag || 'canary-alert',
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: data.url || APP_PAGE },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

// Open app when notification is tapped
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || APP_PAGE, scope)
  if (target.origin !== self.location.origin || target.pathname === new URL(scope).pathname) {
    target.href = new URL(APP_PAGE, scope).href + target.hash
  }
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if (client.url === target.href && 'focus' in client) return client.focus()
      }
      return self.clients.openWindow(target.href)
    })
  )
})
