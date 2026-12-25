// PWA Service Worker registration, update notifications & offline deck/audio cache manager — Lâmina

import { CARD_AUDIO_VERSION } from '../data/cardAudioMeta.js';
import { CARD_IMAGE_VERSION } from '../data/deckData.js';

export const SW_MEDIA_CACHE = 'lamina-tarot-media-v5';
export const SOUND_VERSION = 'm1';
export const ATTUNE_AUDIO_URL = `/sounds/attune.wav?v=${SOUND_VERSION}`;

function buildOfflineMediaUrls(cardIds = []) {
  const cardUrls = [
    `/cards/back.webp?v=${CARD_IMAGE_VERSION}`,
    ...cardIds.map((id) => `/cards/${id}.webp?v=${CARD_IMAGE_VERSION}`),
  ];
  const cardAudioUrls = cardIds.map((id) => `/sounds/cards/${id}.m4a?v=${CARD_AUDIO_VERSION}`);
  return [...cardUrls, ...cardAudioUrls, ATTUNE_AUDIO_URL];
}

export function registerPwa({ onUpdateReady } = {}) {
  if (
    !import.meta.env.PROD ||
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    return () => {};
  }

  let registration = null;
  let notified = false;
  let reloading = false;

  const notifyWaiting = (worker) => {
    if (notified || !worker || typeof onUpdateReady !== 'function') return;
    notified = true;
    onUpdateReady(() => {
      const target = registration?.waiting || worker;
      if (!target) {
        window.location.reload();
        return;
      }
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => {
          if (reloading) return;
          reloading = true;
          window.location.reload();
        },
        { once: true }
      );
      target.postMessage({ type: 'SKIP_WAITING' });
    });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible' && registration) {
      registration.update().catch(() => {});
    }
  };

  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      registration = reg;

      if (reg.waiting && navigator.serviceWorker.controller) {
        notifyWaiting(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            notifyWaiting(newWorker);
          }
        });
      });

      document.addEventListener('visibilitychange', onVisibilityChange);
    })
    .catch(() => {
      // SW unavailable
    });

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}

export async function getOfflineAudioStatus(cardIds = []) {
  const urls = buildOfflineMediaUrls(cardIds);
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { supported: false, cachedCount: 0, totalCount: urls.length };
  }
  try {
    const cache = await caches.open(SW_MEDIA_CACHE);
    let cachedCount = 0;
    for (const url of urls) {
      const hit = await cache.match(url);
      if (hit) cachedCount += 1;
    }
    return { supported: true, cachedCount, totalCount: urls.length };
  } catch {
    return { supported: false, cachedCount: 0, totalCount: urls.length };
  }
}

export async function cacheAllOfflineAudios(cardIds = [], onProgress) {
  const urls = buildOfflineMediaUrls(cardIds);
  const totalCount = urls.length;
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { cachedCount: 0, totalCount };
  }

  const cache = await caches.open(SW_MEDIA_CACHE);
  const missing = [];
  let cachedCount = 0;

  for (const url of urls) {
    const hit = await cache.match(url);
    if (hit) {
      cachedCount += 1;
    } else {
      missing.push(url);
    }
  }

  if (typeof onProgress === 'function') {
    onProgress(cachedCount, totalCount);
  }

  const batchSize = 6;
  for (let i = 0; i < missing.length; i += batchSize) {
    const batch = missing.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (url) => {
        try {
          const res = await fetch(url);
          if (res && res.ok && res.status === 200) {
            await cache.put(url, res);
            cachedCount += 1;
          }
        } catch {
          // Skip failed item and continue batch
        } finally {
          if (typeof onProgress === 'function') {
            onProgress(cachedCount, totalCount);
          }
        }
      })
    );
  }

  return { cachedCount, totalCount };
}
