const cacheName = 'stale-with-revalidate'

// import workbox 
importScripts('https://storage.googleapis.com/workbox-cdn/releases/5.1.2/workbox-sw.js')
const { routing, strategies, expiration, cacheableResponse, precaching } = workbox
console.log(workbox);

precaching.precacheAndRoute([
  { url: '/index.html', revision: '1' },
  { url: '/build/bundle.css', revision: '1' },
  { url: '/build/bundle.js', revision: '1' },
]);

// implements staleWhileRevalidate to js and css routes
routing.registerRoute(
  ({ request }) => request.destination === 'script' ||
    request.destination === 'style',
  new strategies.StaleWhileRevalidate({ cacheName }),
);

routing.registerRoute(
  ({ request }) => request.destination === 'image',
  new strategies.CacheFirst({
    cacheName: 'images',
    plugins: [
      new cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new expiration.ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
      }),
    ],
  })
);

// // removes all caches not named <cacheName>
// const invalidateOldCache = async () => {
//   const keys = await caches.keys()
//   const isOldCache = (key) => key !== cacheName
//   const oldKeys = keys.filter(isOldCache)

//   return Promise.all(oldKeys.map((key) => caches.delete(key)))
// }

// // runs invalidateOldCache on activation
// self.addEventListener('activate', (e) => e.waitUntil(invalidateOldCache()))