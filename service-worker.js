const CACHE_PREFIX = 'plukakang-';
const SHELL_CACHE = 'plukakang-shell-v3.1.0';
const RUNTIME_CACHE = 'plukakang-runtime-v3.1.0';
const APP_SHELL = ['/', '/index.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];
const DATA_PATHS = ['/data.json', '/version.json'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(APP_SHELL);
    // Do not force activation; the user can finish current work first.
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && ![SHELL_CACHE, RUNTIME_CACHE].includes(key)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin && (DATA_PATHS.includes(url.pathname) || url.pathname.startsWith('/api/'))) return;

  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache:'no-store' });
        if (response && response.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put('/index.html', response.clone()).catch(() => {});
        }
        return response;
      } catch (error) {
        return (await caches.match('/index.html')) || (await caches.match('/')) || new Response('plukakang sedang offline. Sambungkan internet lalu coba lagi.', { status:503, headers:{'Content-Type':'text/plain; charset=utf-8'} });
      }
    })());
    return;
  }

  if (url.origin === self.location.origin && APP_SHELL.includes(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) (await caches.open(SHELL_CACHE)).put(request, response.clone());
      return response;
    })());
    return;
  }

  // Runtime cache for CDN CSS, JS and fonts. Cache opaque responses when the CDN permits no-cors delivery.
  if (url.origin !== self.location.origin && /cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (error) {
        if (cached) return cached;
        throw error;
      }
    })());
  }
});
