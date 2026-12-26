import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const PRECACHE_UI_SOUNDS = [
  '/sounds/swap.wav?v=m1',
  '/sounds/shuffle.wav?v=m1',
  '/sounds/cut.wav?v=m1',
  '/sounds/flip.wav?v=m1',
  '/sounds/daily.wav?v=m1',
  '/sounds/ai-done.wav?v=m1',
  '/sounds/correct.wav?v=m1',
  '/sounds/wrong.wav?v=m1',
  '/sounds/complete.wav?v=m1',
];

function laminaPwaPlugin() {
  let outDir = 'dist';
  return {
    name: 'lamina-tarot-pwa-sw',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    writeBundle(_options, bundle) {
      const hash = crypto.createHash('sha256');
      const assetUrls = [];
      const keys = Object.keys(bundle).sort();

      for (const fileName of keys) {
        const chunk = bundle[fileName];
        const size = chunk.type === 'chunk'
          ? chunk.code.length
          : (chunk.source ? chunk.source.length : 0);
        hash.update(`${fileName}:${size}\n`);

        if (
          /^assets\/.*\.(js|css)$/.test(fileName) &&
          !/story-ssr|storyExporter|journalExporter/.test(fileName)
        ) {
          assetUrls.push(`/${fileName}`);
        }
      }

      const buildHash = hash.digest('hex').slice(0, 8);
      const precacheUrls = [
        '/',
        '/manifest.json',
        '/icon.svg',
        '/icon-192.png',
        '/icon-512.png',
        '/apple-touch-icon.png',
        '/bg-starry-purple.webp',
        ...assetUrls,
        ...PRECACHE_UI_SOUNDS,
      ];

      const swSource = `// Lâmina (Tarot de Marselha) Service Worker — Build ${buildHash}
const CACHE_APP = 'lamina-tarot-app-${buildHash}';
const CACHE_MEDIA = 'lamina-tarot-media-v5';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_APP).then((cache) =>
      Promise.allSettled(
        PRECACHE_URLS.map((u) =>
          fetch(u, { cache: 'reload' }).then((res) => {
            if (res && res.ok && res.status === 200) {
              return cache.put(u, res);
            }
            return null;
          })
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                (name.startsWith('lamina-tarot-app-') && name !== CACHE_APP) ||
                (name.startsWith('lamina-tarot-media-') && name !== CACHE_MEDIA)
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function createRangeResponse(request, fullResponse) {
  const rangeHeader = request.headers.get('range');
  const buf = await fullResponse.arrayBuffer();
  const total = buf.byteLength;
  const contentType = fullResponse.headers.get('Content-Type') || 'application/octet-stream';

  const match = /bytes=(\\d*)-(\\d*)/.exec(rangeHeader || '');
  if (!match) {
    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(total),
        'Accept-Ranges': 'bytes',
      },
    });
  }

  let start = match[1] ? parseInt(match[1], 10) : 0;
  let end = match[2] ? parseInt(match[2], 10) : total - 1;
  if (Number.isNaN(start)) start = 0;
  if (Number.isNaN(end) || end >= total) end = total - 1;
  if (!match[1] && match[2]) {
    const suffixLen = parseInt(match[2], 10);
    start = Math.max(0, total - suffixLen);
    end = total - 1;
  }

  if (start > end || start >= total) {
    return new Response(null, {
      status: 416,
      headers: {
        'Content-Range': 'bytes */' + total,
      },
    });
  }

  const sliced = buf.slice(start, end + 1);
  return new Response(sliced, {
    status: 206,
    headers: {
      'Content-Type': contentType,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
      'Content-Length': String(sliced.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function matchAudioCache(request, url) {
  const mediaCache = await caches.open(CACHE_MEDIA);
  const appCache = await caches.open(CACHE_APP);
  let hit = (await mediaCache.match(request.url)) || (await appCache.match(request.url));
  if (!hit) {
    hit =
      (await mediaCache.match(url.pathname, { ignoreSearch: true })) ||
      (await appCache.match(url.pathname, { ignoreSearch: true }));
  }
  return hit || null;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin && (url.pathname.startsWith('/api/') || url.pathname === '/sw.js')) {
    return;
  }
  if (!isSameOrigin && !FONT_HOSTS.has(url.hostname)) {
    return;
  }

  // Google Fonts: Stale-While-Revalidate in media cache
  if (!isSameOrigin && FONT_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(CACHE_MEDIA).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok && res.status === 200) {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const net = await networkPromise;
        return net || new Response('', { status: 504 });
      })
    );
    return;
  }

  // SPA navigation requests: Network-First
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (res) => {
          if (res && res.ok && res.status === 200) {
            const cache = await caches.open(CACHE_APP);
            cache.put('/', res.clone());
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match('/');
          return cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        })
    );
    return;
  }

  // Hashed Vite assets: Cache-First
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(CACHE_APP).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res && res.ok && res.status === 200) {
          cache.put(request, res.clone());
        }
        return res;
      })
    );
    return;
  }

  // Restored CBD Tarot de Marseille (Conver 1760) WebP card scans + back: Cache-First by versioned URL
  if (url.pathname.startsWith('/cards/')) {
    event.respondWith(
      caches.open(CACHE_MEDIA).then(async (cache) => {
        const cached = await cache.match(request.url);
        if (cached) return cached;
        const res = await fetch(request, { cache: 'no-cache' });
        if (res && res.ok && res.status === 200) {
          cache.put(request.url, res.clone());
        }
        return res;
      })
    );
    return;
  }

  // Audio assets: Cache-First with Safari iOS Range/206 support (never cache 206!)
  if (url.pathname.startsWith('/sounds/')) {
    event.respondWith(
      (async () => {
        const hasRange = request.headers.has('range');
        const cached = await matchAudioCache(request, url);
        if (cached) {
          return hasRange ? createRangeResponse(request, cached) : cached;
        }

        const netRes = await fetch(request);
        if (hasRange) {
          event.waitUntil(
            fetch(url.href)
              .then(async (fullRes) => {
                if (fullRes && fullRes.ok && fullRes.status === 200) {
                  const mediaCache = await caches.open(CACHE_MEDIA);
                  await mediaCache.put(url.href, fullRes);
                }
              })
              .catch(() => {})
          );
          return netRes;
        }

        if (netRes && netRes.ok && netRes.status === 200) {
          const mediaCache = await caches.open(CACHE_MEDIA);
          event.waitUntil(mediaCache.put(url.href, netRes.clone()));
        }
        return netRes;
      })()
    );
    return;
  }

  // Other same-origin static files (manifest, icons): Stale-While-Revalidate
  event.respondWith(
    caches.open(CACHE_APP).then(async (cache) => {
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            cache.put(request, res.clone());
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      const net = await networkPromise;
      return net || new Response('', { status: 504 });
    })
  );
});
`;

      const swPath = path.resolve(process.cwd(), outDir, 'sw.js');
      fs.mkdirSync(path.dirname(swPath), { recursive: true });
      fs.writeFileSync(swPath, swSource, 'utf8');
      console.log(`[lamina-pwa] Generated ${swPath} (build ${buildHash}, ${precacheUrls.length} precached URLs)`);
    },
  };
}

const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version || '1.0.0'),
  },
  plugins: [react(), laminaPwaPlugin()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
            if (id.includes('motion') || id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
              return 'vendor-react';
            }
          }
          return undefined;
        },
      },
    },
  },
});
