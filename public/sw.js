const CACHE_NAME = 'central-split-pro-shell-v3.0.0';
const PUBLIC_STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
];

// Caminhos privados/autenticados que NUNCA devem ser armazenados em cache offline
const EXCLUDED_PATHS = ['/api/', '/admin/', '/internal/', '/private/'];

function isCacheablePublicRequest(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  // Nunca armazena respostas de outros domínios (ex.: Supabase Auth / PostgreSQL / Kiwify)
  if (url.origin !== self.location.origin) return false;
  if (url.hostname.includes('supabase.co')) return false;
  if (request.headers.get('authorization')) return false;
  return !EXCLUDED_PATHS.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PUBLIC_STATIC_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('split-pro-') ||
                key.startsWith('diagnostico-split-pro-') ||
                key.startsWith('central-split-pro-')
            )
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data && event.data.type === 'CLEAR_PRIVATE_CACHES') {
    event.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
  }
});

self.addEventListener('fetch', (event) => {
  if (!isCacheablePublicRequest(event.request)) return;

  // Navegação SPA: network-first para evitar servir versão antiga após atualização ou revogação
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Ativos estáticos públicos da shell: stale-while-revalidate
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
