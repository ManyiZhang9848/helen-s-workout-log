const CACHE_NAME = 'workout-cache-v68-fast-boot-idb-mirror';
// Trigger Pages deploy retry after transient artifact metadata error (2026-12-22)
// 动作库与固定器械图片单独一个缓存：页面升级时不清空（图片内容基本不变），也不会把页面缓存撑大
const MEDIA_CACHE = 'workout-media-v1';
const MEDIA_LIMIT = 300;
const MACHINE_ASSETS = [
  'machines/ab-crunch.png',
  'machines/back-extension.png',
  'machines/biceps-curl.png',
  'machines/cable-crossover.png',
  'machines/chest-press.png',
  'machines/glute-extension.png',
  'machines/hip-abductor.png',
  'machines/hip-adductor.png',
  'machines/lat-pulldown.png',
  'machines/lateral-raise.png',
  'machines/leg-curl.png',
  'machines/leg-extension.png',
  'machines/leg-press.png',
  'machines/pec-fly.png',
  'machines/seated-row.png',
  'machines/shoulder-press.png',
  'machines/smith-machine.png',
  'machines/triceps-extension.png'
];
const STATIC_ASSETS = [
  './',
  'index.html',
  'en.html',
  'i18n.js',
  'catalog-data.js',
  'vault-presets.js',
  'seed-data.js',
  'machines-data.js',
  'female-body-data.js',
  'workout-extras.css',
  'workout-extras.js',
  'workout-videos.js',
  'workout-history.js',
  'workout-app.css',
  'workout-app.js',
  'workout-i18n.js',
  'vendor/html2canvas.min.js',
  'manifest.json',
  'manifest-en.json',
  'logo.png',
  'icon.svg',
  'icon-32.png',
  'apple-touch-icon-180.png',
  'apple-touch-icon.png',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'studio/',
  'studio/index.html',
  'studio/studio.css',
  'studio/core.js',
  'studio/app.js',
  'studio/modules/workout-log.js',
  'studio/modules/history.js',
  'studio/modules/goal.js',
  'studio/modules/library.js',
  'studio/modules/playbook.js',
  'studio/modules/anatomy.js',
  'studio/modules/targets-feel.js',
  'studio/modules/recommend-clip.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then(cache => Promise.allSettled(STATIC_ASSETS.map(url => cache.add(url)))),
      caches.open(MEDIA_CACHE).then(cache => Promise.allSettled(MACHINE_ASSETS.map(url => cache.add(url))))
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME && key !== MEDIA_CACHE) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 超过上限时删掉最早缓存的图片（Cache API 的 keys() 按写入顺序返回）
async function trimMediaCache(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MEDIA_LIMIT; i += 1) await cache.delete(keys[i]);
}

function fetchWithTimeout(req, ms) {
  if (typeof AbortController === 'undefined') return fetch(req);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // 外部 AI 接口（如 DeepSeek、Ollama）不走缓存
  if (url.pathname.includes('/chat/completions') || url.pathname.includes('/models') || event.request.method !== 'GET') {
    return;
  }

  // 动作库 CDN 图片与本地固定器械图片：体积稳定，优先读 MEDIA_CACHE 并后台更新
  if (url.hostname.includes('jsdelivr.net') || (url.origin === self.location.origin && /\/machines\/.+\.(?:png|jpe?g|webp)$/i.test(url.pathname))) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(cache => {
        return cache.match(event.request, { ignoreSearch: true }).then(cachedResponse => {
          const fetchPromise = fetchWithTimeout(event.request, 8000).then(networkResponse => {
            if (networkResponse && networkResponse.status === 200) {
              cache.put(event.request, networkResponse.clone()).then(() => trimMediaCache(cache));
            }
            return networkResponse;
          }).catch(() => cachedResponse || Response.error());

          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  if (url.origin === self.location.origin) {
    // 1) 页面导航（HTML）：优先 2.2s 内取最新，超时立刻回退本地缓存，避免弱网白屏/假空记录
    if (event.request.mode === 'navigate') {
      const fallbackKey = url.pathname.includes('/studio') ? 'studio/index.html' : 'index.html';
      const netPromise = fetch(new Request(url.href, { cache: 'no-cache' })).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return networkResponse;
      });
      event.waitUntil(netPromise.catch(() => {}));
      event.respondWith((async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true }) || await caches.match(fallbackKey);
        if (!cached) {
          return netPromise.catch(() => Response.error());
        }
        let timer;
        const timeoutFallback = new Promise(resolve => {
          timer = setTimeout(() => resolve(cached), 2200);
        });
        try {
          const res = await Promise.race([netPromise, timeoutFallback]);
          clearTimeout(timer);
          return res || cached;
        } catch {
          clearTimeout(timer);
          return cached;
        }
      })());
      return;
    }

    // 2) 本站静态资源（JS / CSS / PNG / SVG / JSON）：精准 URL Cache-First（带 ?v= 版本号，命中即秒开），未命中带 6s 超时回退
    event.respondWith((async () => {
      const exactCached = await caches.match(event.request);
      if (exactCached) return exactCached;
      try {
        const networkResponse = await fetchWithTimeout(event.request, 6000);
        if (networkResponse && networkResponse.status === 200) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return networkResponse;
      } catch {
        const looseCached = await caches.match(event.request, { ignoreSearch: true });
        return looseCached || Response.error();
      }
    })());
    return;
  }
});
