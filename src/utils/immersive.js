// Unified Web Audio API 8D spatial sound engine — Lâmina (Tarot de Marselha)
// Sound design principles:
// - 100% Web Audio API on a SINGLE shared AudioContext (zero HTMLAudioElement conflicts on iOS Safari)
// - iOS 'ambient' audioSession respects physical Silent/Ring switch
// - Routine navigation/taps/modals are HAPTIC ONLY (no tiring repetitive chirps)
// - Audio unlock & playback ALWAYS run BEFORE synthetic iOS Taptic switch clicks
// - Deferred pending playback resumes seamlessly once iOS AudioContext transitions to 'running'

import { CARD_AUDIO_LOOP_SEC, CARD_AUDIO_VERSION } from '../data/cardAudioMeta.js';
import { deckHasCardAudio } from '../data/decks/index.js';
import { PRISM_CARD_IDS, PRISM_AUDIO_VERSION } from '../data/decks/prism.js';

const IMMERSIVE_STORAGE_KEY = 'lamina_tarot_immersive_enabled';

const SOUND_FILES = {
  swap: '/sounds/swap.wav?v=m1',
  shuffle: '/sounds/shuffle.wav?v=m1',
  cut: '/sounds/cut.wav?v=m1',
  flip: '/sounds/flip.wav?v=m1',
  daily: '/sounds/daily.wav?v=m1',
  'ai-done': '/sounds/ai-done.wav?v=m1',
  correct: '/sounds/correct.wav?v=m1',
  wrong: '/sounds/wrong.wav?v=m1',
  complete: '/sounds/complete.wav?v=m1',
  attune: '/sounds/attune.wav?v=m1',
};

const PRELOAD_UI_KINDS = ['swap', 'flip', 'daily', 'shuffle', 'cut', 'attune'];

// Restrained, velvet levels so sounds feel atmospheric instead of intrusive
const SOUND_VOLUMES = {
  swap: 0.22,
  shuffle: 0.38,
  cut: 0.38,
  flip: 0.30,
  daily: 0.42,
  'ai-done': 0.38,
  correct: 0.32,
  wrong: 0.28,
  complete: 0.42,
  attune: 0.40,
};

// Minimum ms between triggers of the same sound (prevents audio machine-gunning)
const SOUND_COOLDOWNS = {
  swap: 220,
  shuffle: 450,
  cut: 350,
  flip: 180,
  daily: 600,
  'ai-done': 600,
  correct: 150,
  wrong: 200,
  complete: 700,
  attune: 500,
};

// Subtle organic pitch jitter for repeatable sounds so they don't feel robotic
const PITCH_JITTER_KINDS = new Set(['swap', 'flip', 'correct']);

const uiBufferCache = new Map();
const pendingUiLoads = new Map();
const lastPlayedAt = new Map();

let audioSessionConfigured = false;
let webAudioUnlocked = false;
let uiPreloadStarted = false;
let sharedAudioCtx = null;
let iosHapticLabel = null;
let iosHapticInput = null;

// Attune sound state (Web Audio API)
let activeAttuneSource = null;
let activeAttuneGain = null;
let pendingAttunePlayback = null;
let attuneToken = 0;

// Card ambient loop state (Web Audio API)
const cardBufferCache = new Map();
const pendingCardLoads = new Map();
let activeCardSource = null;
let activeCardGain = null;
let activeCardId = null;
let pendingCardPlayback = null;
let cardAmbientToken = 0;

function decodeAudioBuffer(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const onOk = (buf) => {
      if (!settled) {
        settled = true;
        resolve(buf);
      }
    };
    const onErr = (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };
    try {
      const maybePromise = ctx.decodeAudioData(arrayBuffer, onOk, onErr);
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(onOk, onErr);
      }
    } catch (err) {
      onErr(err);
    }
  });
}

function configureIosAudioSession() {
  if (audioSessionConfigured || typeof navigator === 'undefined') return;
  try {
    if ('audioSession' in navigator && navigator.audioSession) {
      navigator.audioSession.type = 'ambient';
      audioSessionConfigured = true;
    }
  } catch {
    // Unsupported browser — safely ignore
  }
}

function flushPendingAttunePlayback() {
  if (!pendingAttunePlayback || !sharedAudioCtx || sharedAudioCtx.state !== 'running') return;
  const { buf, loop, token } = pendingAttunePlayback;
  if (token !== attuneToken) {
    pendingAttunePlayback = null;
    return;
  }
  pendingAttunePlayback = null;
  startAttuneBufferNow(sharedAudioCtx, buf, loop, token);
}

function flushPendingCardPlayback() {
  if (!pendingCardPlayback || !sharedAudioCtx || sharedAudioCtx.state !== 'running') return;
  const { cardId, loopBuf, token } = pendingCardPlayback;
  if (token !== cardAmbientToken || activeCardId !== cardId) {
    pendingCardPlayback = null;
    return;
  }
  pendingCardPlayback = null;
  startCardBufferNow(sharedAudioCtx, cardId, loopBuf, token);
}

function handleAudioCtxStateChange() {
  if (!sharedAudioCtx) return;
  if (sharedAudioCtx.state === 'running') {
    webAudioUnlocked = true;
    flushPendingAttunePlayback();
    flushPendingCardPlayback();
  }
}

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (sharedAudioCtx && sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx.removeEventListener('statechange', handleAudioCtxStateChange);
    } catch {
      // Ignore
    }
    sharedAudioCtx = null;
    uiBufferCache.clear();
    cardBufferCache.clear();
    webAudioUnlocked = false;
  }
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
    try {
      sharedAudioCtx.addEventListener('statechange', handleAudioCtxStateChange);
    } catch {
      sharedAudioCtx.onstatechange = handleAudioCtxStateChange;
    }
  }
  return sharedAudioCtx;
}

function fetchAndDecodeUiSound(ctx, kind) {
  if (!SOUND_FILES[kind]) return Promise.reject(new Error('Unknown sound'));
  if (uiBufferCache.has(kind)) return Promise.resolve(uiBufferCache.get(kind));
  if (pendingUiLoads.has(kind)) return pendingUiLoads.get(kind);

  const url = SOUND_FILES[kind];
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`UI audio fetch failed: ${kind}`);
      return res.arrayBuffer();
    })
    .then((ab) => decodeAudioBuffer(ctx, ab))
    .then((buf) => {
      uiBufferCache.set(kind, buf);
      pendingUiLoads.delete(kind);
      return buf;
    })
    .catch((err) => {
      pendingUiLoads.delete(kind);
      throw err;
    });

  pendingUiLoads.set(kind, promise);
  return promise;
}

function preloadUiSoundsInBackground(ctx) {
  if (uiPreloadStarted || !ctx) return;
  uiPreloadStarted = true;
  PRELOAD_UI_KINDS.forEach((kind) => {
    fetchAndDecodeUiSound(ctx, kind).catch(() => {});
  });
}

function unlockWebAudio() {
  configureIosAudioSession();
  const ctx = getAudioCtx();
  if (!ctx) return null;
  try {
    if (ctx.state !== 'running') {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (ctx.state === 'running') {
            webAudioUnlocked = true;
            flushPendingAttunePlayback();
            flushPendingCardPlayback();
          }
        }).catch(() => {});
      }
    }
    if (!webAudioUnlocked || ctx.state !== 'running') {
      // 1-sample silent buffer unlocks Web Audio output on iOS Safari inside a user gesture
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
      if (ctx.state === 'running') {
        webAudioUnlocked = true;
      }
    }
  } catch {
    // Will retry on next user gesture
  }
  return ctx;
}

function ensureIosHapticSwitch() {
  if (typeof document === 'undefined') return null;
  if (iosHapticLabel && document.body.contains(iosHapticLabel)) {
    return iosHapticLabel;
  }
  try {
    const id = 'prism-ios-taptic-switch';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = id;
    input.setAttribute('switch', '');
    input.setAttribute('aria-hidden', 'true');
    input.tabIndex = -1;
    // Keep mounted inside viewport at 1x1 tiny opacity (display:none suppresses Taptic on iOS)
    input.style.cssText =
      'position:fixed;top:0;left:0;width:1px;height:1px;margin:0;padding:0;border:0;opacity:0.001;pointer-events:none;z-index:-1;';

    const label = document.createElement('label');
    label.htmlFor = id;
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;top:0;left:0;width:1px;height:1px;margin:0;padding:0;border:0;opacity:0.001;pointer-events:none;z-index:-1;';

    document.body.appendChild(input);
    document.body.appendChild(label);
    iosHapticInput = input;
    iosHapticLabel = label;
  } catch {
    iosHapticLabel = null;
    iosHapticInput = null;
  }
  return iosHapticLabel;
}

function primeAudioOnFirstGesture() {
  const ctx = unlockWebAudio();
  if (ctx) {
    preloadUiSoundsInBackground(ctx);
  }
  ensureIosHapticSwitch();
}

if (typeof window !== 'undefined') {
  configureIosAudioSession();
  const handleGestureUnlock = (ev) => {
    if (ev && ev.isTrusted === false) return;
    if (ev && (ev.target === iosHapticLabel || ev.target === iosHapticInput)) return;

    const needsUnlock =
      !webAudioUnlocked ||
      !uiPreloadStarted ||
      (sharedAudioCtx && sharedAudioCtx.state !== 'running') ||
      Boolean(pendingCardPlayback) ||
      Boolean(pendingAttunePlayback);

    if (needsUnlock) {
      primeAudioOnFirstGesture();
      if (sharedAudioCtx && sharedAudioCtx.state === 'running') {
        flushPendingAttunePlayback();
        flushPendingCardPlayback();
      }
    }
  };

  window.addEventListener('touchend', handleGestureUnlock, { capture: true, passive: true });
  window.addEventListener('pointerup', handleGestureUnlock, { capture: true, passive: true });
  window.addEventListener('click', handleGestureUnlock, { capture: true, passive: true });
  window.addEventListener('keydown', handleGestureUnlock, { capture: true, passive: true });

  const handlePageVisible = () => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    if (
      sharedAudioCtx &&
      sharedAudioCtx.state !== 'running' &&
      (activeCardId || pendingCardPlayback || activeAttuneSource || pendingAttunePlayback)
    ) {
      configureIosAudioSession();
      sharedAudioCtx
        .resume()
        .then(() => {
          flushPendingAttunePlayback();
          flushPendingCardPlayback();
        })
        .catch(() => {});
    }
  };

  document.addEventListener('visibilitychange', handlePageVisible);
  window.addEventListener('pageshow', handlePageVisible);
}

export function loadImmersivePreference() {
  try {
    const saved = window.localStorage.getItem(IMMERSIVE_STORAGE_KEY);
    if (saved === null) return true;
    return saved === 'true';
  } catch {
    return true;
  }
}

export function saveImmersivePreference(enabled) {
  try {
    window.localStorage.setItem(IMMERSIVE_STORAGE_KEY, String(Boolean(enabled)));
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Triggers haptic feedback synchronously inside a user gesture:
 * - Android / Chrome: navigator.vibrate(pattern)
 * - iOS 17.4+ / 18+ Safari: native Taptic Engine via <input type="checkbox" switch>
 */
export function triggerHaptic(pattern = 8) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
      return;
    }
  } catch {
    // Fall through to iOS Taptic switch
  }

  try {
    const label = ensureIosHapticSwitch();
    if (label) {
      label.click();
    }
  } catch {
    // Unsupported device
  }
}

function playUiBufferNow(ctx, kind, buf) {
  try {
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.playbackRate.value = PITCH_JITTER_KINDS.has(kind)
      ? 0.975 + Math.random() * 0.05
      : 1.0;

    const gain = ctx.createGain();
    gain.gain.value = SOUND_VOLUMES[kind] ?? 0.3;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    };
    source.start(0);
  } catch {
    // Safely ignore playback errors
  }
}

function playSoundFile(kind) {
  if (!SOUND_FILES[kind]) return; // Haptic-only event (e.g. 'tap', 'modal')
  const ctx = unlockWebAudio();
  if (!ctx) return;

  const now = performance.now ? performance.now() : Date.now();
  const minGap = SOUND_COOLDOWNS[kind] ?? 180;
  const last = lastPlayedAt.get(kind) ?? 0;
  if (now - last < minGap) return;
  lastPlayedAt.set(kind, now);

  const triggeredAt = now;
  const launch = (buf) => {
    const elapsed = (performance.now ? performance.now() : Date.now()) - triggeredAt;
    if (elapsed > 650) return; // Avoid delayed stale UI sound after slow first fetch
    if (ctx.state === 'running') {
      playUiBufferNow(ctx, kind, buf);
    } else {
      ctx
        .resume()
        .then(() => {
          const late = (performance.now ? performance.now() : Date.now()) - triggeredAt;
          if (late <= 650 && ctx.state === 'running') {
            playUiBufferNow(ctx, kind, buf);
          }
        })
        .catch(() => {});
    }
  };

  if (uiBufferCache.has(kind)) {
    launch(uiBufferCache.get(kind));
    return;
  }

  fetchAndDecodeUiSound(ctx, kind).then(launch).catch(() => {});
}

export function triggerImmersive(kind, enabled) {
  if (!enabled) return;

  // 1. Unlock & play Web Audio BEFORE synthetic iOS Taptic switch label.click()
  unlockWebAudio();
  playSoundFile(kind);

  // 2. Synchronous haptic pulse (subtle for routine UI, expressive for rituals)
  if (kind === 'tap' || kind === 'modal') triggerHaptic(6);
  else if (kind === 'swap') triggerHaptic(10);
  else if (kind === 'shuffle') triggerHaptic([12, 28, 12, 28, 16]);
  else if (kind === 'cut') triggerHaptic(18);
  else if (kind === 'flip') triggerHaptic([8, 18, 12]);
  else if (kind === 'daily') triggerHaptic([12, 24, 18]);
  else if (kind === 'ai-done') triggerHaptic([12, 22, 16]);
  else if (kind === 'correct') triggerHaptic([10, 16, 12]);
  else if (kind === 'wrong') triggerHaptic([20, 26, 20]);
  else if (kind === 'complete') triggerHaptic([12, 22, 14, 22, 24]);
}

function stopActiveAttuneNodes(fadeMs = 420) {
  const src = activeAttuneSource;
  const gain = activeAttuneGain;
  activeAttuneSource = null;
  activeAttuneGain = null;
  if (!src || !gain || !sharedAudioCtx) return;

  const ctx = sharedAudioCtx;
  const now = ctx.currentTime;
  const fadeSec = Math.max(0.02, (fadeMs || 0) / 1000);

  const cleanup = () => {
    try {
      src.stop();
      src.disconnect();
      gain.disconnect();
    } catch {
      // Already stopped
    }
  };

  try {
    gain.gain.cancelScheduledValues(now);
    const currentVal = Math.max(0.0001, gain.gain.value);
    gain.gain.setValueAtTime(currentVal, now);
    if (fadeMs > 0 && ctx.state === 'running') {
      gain.gain.linearRampToValueAtTime(0, now + fadeSec);
      window.setTimeout(cleanup, fadeMs + 60);
    } else {
      cleanup();
    }
  } catch {
    cleanup();
  }
}

function startAttuneBufferNow(ctx, buf, loop, token) {
  if (token !== attuneToken) return;
  try {
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = Boolean(loop);

    const gain = ctx.createGain();
    const targetVol = SOUND_VOLUMES.attune ?? 0.4;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetVol, now + 0.14);

    source.connect(gain);
    gain.connect(ctx.destination);
    source.onended = () => {
      if (activeAttuneSource === source) {
        activeAttuneSource = null;
        activeAttuneGain = null;
      }
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    };
    source.start(0);

    activeAttuneSource = source;
    activeAttuneGain = gain;
  } catch {
    // Safely ignore playback errors
  }
}

/**
 * Starts the 10-second 8D spatial meditation sound on the unified Web Audio context.
 * Supports loop=true for indeterminate waits like Gemini AI generation.
 */
export function startAttuneAudio(enabled, { loop = false } = {}) {
  if (!enabled) return;
  const ctx = unlockWebAudio();
  if (!ctx) return;

  stopActiveAttuneNodes(160);
  pendingAttunePlayback = null;
  const token = (attuneToken += 1);

  const launch = (buf) => {
    if (token !== attuneToken) return;
    if (ctx.state === 'running') {
      startAttuneBufferNow(ctx, buf, loop, token);
    } else {
      pendingAttunePlayback = { buf, loop, token };
      ctx
        .resume()
        .then(() => {
          flushPendingAttunePlayback();
        })
        .catch(() => {});
    }
  };

  if (uiBufferCache.has('attune')) {
    launch(uiBufferCache.get('attune'));
    return;
  }

  fetchAndDecodeUiSound(ctx, 'attune').then(launch).catch(() => {});
}

/**
 * Gracefully fades out and stops the 8D meditation sound.
 */
export function stopAttuneAudio({ fadeMs = 420 } = {}) {
  attuneToken += 1;
  pendingAttunePlayback = null;
  stopActiveAttuneNodes(fadeMs);
}

/**
 * Builds a sample-accurate, mathematically seamless looping AudioBuffer for AAC .m4a:
 * 1. Scans across all channels to trim exact AAC encoder priming silence (up to 80ms).
 * 2. Slices to the exact known musical loop length L (from CARD_AUDIO_LOOP_SEC) so tempo
 *    never drifts across bars.
 * 3. Blends the extra wrapped continuation tail past L into the head with a 25ms equal-power
 *    crossfade for zero click and unbroken chamber reverb.
 */
function buildSeamlessLoopBuffer(ctx, rawBuffer, expectedLoopSec = 0) {
  const sr = rawBuffer.sampleRate;
  const numCh = rawBuffer.numberOfChannels;
  const totalLen = rawBuffer.length;

  const thr = 0.0008;
  const maxTrim = Math.min(Math.floor(0.08 * sr), totalLen);
  let start = 0;
  outer: for (let i = 0; i < maxTrim; i += 1) {
    for (let c = 0; c < numCh; c += 1) {
      if (Math.abs(rawBuffer.getChannelData(c)[i]) >= thr) {
        start = i;
        break outer;
      }
    }
  }

  const targetLen = expectedLoopSec > 0 ? Math.round(expectedLoopSec * sr) : 0;
  const exactXf = Math.floor(0.025 * sr);

  if (targetLen > sr * 4 && start + targetLen + exactXf <= totalLen) {
    const outBuf = ctx.createBuffer(numCh, targetLen, sr);
    for (let c = 0; c < numCh; c += 1) {
      const src = rawBuffer.getChannelData(c);
      const dst = outBuf.getChannelData(c);
      for (let i = 0; i < targetLen; i += 1) {
        dst[i] = src[start + i];
      }
      for (let i = 0; i < exactXf; i += 1) {
        const t = i / exactXf;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        const headSample = src[start + i];
        const tailContSample = src[start + targetLen + i];
        dst[i] = headSample * fadeIn + tailContSample * fadeOut;
      }
    }
    return outBuf;
  }

  // Defensive fallback if continuation tail is unavailable
  let end = totalLen - 1;
  const minEnd = Math.max(start, totalLen - 1 - maxTrim);
  while (end > minEnd) {
    let loud = false;
    for (let c = 0; c < numCh; c += 1) {
      if (Math.abs(rawBuffer.getChannelData(c)[end]) >= thr) {
        loud = true;
        break;
      }
    }
    if (loud) break;
    end -= 1;
  }

  const trimmedLen = end - start + 1;
  const useStart = trimmedLen > sr * 4 ? start : 0;
  const useLen = trimmedLen > sr * 4 ? trimmedLen : totalLen;
  const xf = Math.min(Math.floor(0.04 * sr), Math.floor(useLen * 0.05));
  const outLen = Math.max(1, useLen - xf);
  const outBuf = ctx.createBuffer(numCh, outLen, sr);

  for (let c = 0; c < numCh; c += 1) {
    const src = rawBuffer.getChannelData(c);
    const dst = outBuf.getChannelData(c);
    for (let i = 0; i < outLen; i += 1) {
      dst[i] = src[useStart + i];
    }
    for (let i = 0; i < xf; i += 1) {
      const t = i / xf;
      const fadeIn = Math.sin(t * Math.PI * 0.5);
      const fadeOut = Math.cos(t * Math.PI * 0.5);
      dst[i] = src[useStart + i] * fadeIn + src[useStart + outLen + i] * fadeOut;
    }
  }
  return outBuf;
}

function stopActiveCardNodes(fadeMs = 600) {
  const src = activeCardSource;
  const gain = activeCardGain;
  activeCardSource = null;
  activeCardGain = null;
  if (!src || !gain || !sharedAudioCtx) return;

  const ctx = sharedAudioCtx;
  const now = ctx.currentTime;
  const fadeSec = Math.max(0.02, (fadeMs || 0) / 1000);

  const cleanupNode = () => {
    try {
      src.stop();
      src.disconnect();
      gain.disconnect();
    } catch {
      // Already stopped
    }
  };

  try {
    gain.gain.cancelScheduledValues(now);
    const currentVal = Math.max(0.0001, gain.gain.value);
    gain.gain.setValueAtTime(currentVal, now);
    if (fadeMs > 0 && ctx.state === 'running') {
      gain.gain.linearRampToValueAtTime(0, now + fadeSec);
      window.setTimeout(cleanupNode, fadeMs + 60);
    } else {
      cleanupNode();
    }
  } catch {
    cleanupNode();
  }
}

const CARD_CACHE_MAX = 20;

function getCachedCardBuffer(cardId) {
  if (!cardBufferCache.has(cardId)) return null;
  const buf = cardBufferCache.get(cardId);
  // Refresh LRU recency
  cardBufferCache.delete(cardId);
  cardBufferCache.set(cardId, buf);
  return buf;
}

function setCachedCardBuffer(cardId, buf) {
  if (cardBufferCache.has(cardId)) {
    cardBufferCache.delete(cardId);
  }
  cardBufferCache.set(cardId, buf);
  while (cardBufferCache.size > CARD_CACHE_MAX) {
    let evicted = false;
    for (const key of cardBufferCache.keys()) {
      if (key !== activeCardId && key !== cardId) {
        cardBufferCache.delete(key);
        evicted = true;
        break;
      }
    }
    if (!evicted) break;
  }
}

function fetchAndDecodeCard(ctx, cardId) {
  const cached = getCachedCardBuffer(cardId);
  if (cached) return Promise.resolve(cached);
  if (pendingCardLoads.has(cardId)) return pendingCardLoads.get(cardId);

  const isPrism = PRISM_CARD_IDS.has(cardId);
  const version = isPrism ? PRISM_AUDIO_VERSION : CARD_AUDIO_VERSION;
  const url = `/sounds/cards/${cardId}.m4a?v=${version}`;
  const expectedLoopSec = isPrism ? 0 : CARD_AUDIO_LOOP_SEC[cardId] || 0;

  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Card audio fetch failed: ${cardId}`);
      return res.arrayBuffer();
    })
    .then((ab) => decodeAudioBuffer(ctx, ab))
    .then((rawBuf) => {
      const seamless = buildSeamlessLoopBuffer(ctx, rawBuf, expectedLoopSec);
      setCachedCardBuffer(cardId, seamless);
      pendingCardLoads.delete(cardId);
      return seamless;
    })
    .catch((err) => {
      pendingCardLoads.delete(cardId);
      throw err;
    });

  pendingCardLoads.set(cardId, promise);
  return promise;
}

function startCardBufferNow(ctx, cardId, loopBuf, token) {
  if (token !== cardAmbientToken || activeCardId !== cardId || ctx.state !== 'running') return;
  try {
    const source = ctx.createBufferSource();
    source.buffer = loopBuf;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = loopBuf.duration;
    // Exact original Renaissance tuning and tempo per card
    source.playbackRate.value = 1.0;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const targetVol = 0.46;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetVol, now + 0.30);

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);

    activeCardSource = source;
    activeCardGain = gain;
  } catch {
    if (token === cardAmbientToken) {
      activeCardId = null;
    }
  }
}

function isCardAudioDisabledForDeck(cardId) {
  if (!cardId || cardId === 'm22' || cardId === 'm23' || String(cardId).startsWith('len')) {
    return true;
  }
  // Prism Oracle cards carry their own 8D .m4a loop even when opened from Daily Card / Journal
  if (PRISM_CARD_IDS.has(cardId)) {
    return false;
  }
  if (typeof document !== 'undefined') {
    const deck = document.documentElement?.getAttribute('data-deck') || 'marselha';
    if (!deckHasCardAudio(deck)) return true;
  }
  return false;
}

export function preloadCardAmbient(cardId) {
  if (isCardAudioDisabledForDeck(cardId)) return;
  if (!cardId || (!CARD_AUDIO_LOOP_SEC[cardId] && !PRISM_CARD_IDS.has(cardId))) return;
  if (cardBufferCache.has(cardId)) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  fetchAndDecodeCard(ctx, cardId).catch(() => {});
}

/**
 * Starts the truly gapless Renaissance chamber music loop composed specifically for this card.
 * Uses Web Audio API (AudioBufferSourceNode + GainNode) on the shared AudioContext.
 * Never schedules a dead source on a suspended/interrupted iOS AudioContext — queues
 * cleanly and starts the instant ctx.state transitions to 'running'.
 */
export function startCardAmbient(cardId, enabled) {
  if (isCardAudioDisabledForDeck(cardId)) {
    stopCardAmbient({ fadeMs: 180 });
    return;
  }
  if (!enabled || !cardId) return;
  const ctx = unlockWebAudio();
  if (!ctx) return;

  if (
    activeCardId === cardId &&
    (activeCardSource || pendingCardLoads.has(cardId) || pendingCardPlayback?.cardId === cardId)
  ) {
    if (ctx.state === 'running' && pendingCardPlayback?.cardId === cardId) {
      flushPendingCardPlayback();
    } else if (ctx.state !== 'running') {
      ctx
        .resume()
        .then(() => {
          flushPendingCardPlayback();
        })
        .catch(() => {});
    }
    return;
  }

  pendingCardPlayback = null;
  stopActiveCardNodes(220);
  activeCardId = cardId;

  const token = (cardAmbientToken += 1);

  const launchBuffer = (loopBuf) => {
    if (token !== cardAmbientToken || activeCardId !== cardId) return;
    if (ctx.state === 'running') {
      startCardBufferNow(ctx, cardId, loopBuf, token);
    } else {
      pendingCardPlayback = { cardId, loopBuf, token };
      ctx
        .resume()
        .then(() => {
          flushPendingCardPlayback();
        })
        .catch(() => {});
    }
  };

  const cached = getCachedCardBuffer(cardId);
  if (cached) {
    launchBuffer(cached);
    return;
  }

  fetchAndDecodeCard(ctx, cardId)
    .then(launchBuffer)
    .catch(() => {
      if (token === cardAmbientToken && activeCardId === cardId) {
        activeCardId = null;
        pendingCardPlayback = null;
      }
    });
}

/**
 * Smoothly fades out (via Web Audio GainNode — works on iOS Safari) and stops the card loop.
 * When onlyIfCardId is provided, leaves playback untouched if a different card is now active.
 */
export function stopCardAmbient({ fadeMs = 620, onlyIfCardId = null } = {}) {
  if (onlyIfCardId && activeCardId !== onlyIfCardId) return;
  cardAmbientToken += 1;
  activeCardId = null;
  pendingCardPlayback = null;
  stopActiveCardNodes(fadeMs);
}
