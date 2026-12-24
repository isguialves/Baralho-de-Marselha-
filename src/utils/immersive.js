// Calm Spatial 8D HTML5 <audio> sound engine (inspired by "Moon over Still Water")
// Sound design principles:
// - Routine navigation/taps/modals are HAPTIC ONLY (no tiring repetitive chirps)
// - Audio is reserved strictly for ritual moments & semantic feedback
// - Per-sound cooldowns, single-voice cutoffs, gentle volumes & micro pitch variation
// - iOS 'ambient' audioSession respects physical Silent/Ring switch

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

// Single voice element per sound kind (never overlaps 3 copies of itself)
const audioElements = new Map();
const lastPlayedAt = new Map();
let audioSessionConfigured = false;
let audioUnlocked = false;
let webAudioUnlocked = false;
let sharedAudioCtx = null;
let iosHapticLabel = null;
let iosHapticInput = null;

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  return sharedAudioCtx;
}

function unlockWebAudio() {
  const ctx = getAudioCtx();
  if (!ctx) return null;
  try {
    if (ctx.state !== 'running') {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          webAudioUnlocked = true;
        }).catch(() => {});
      }
    }
    if (!webAudioUnlocked) {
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

function getAudioElement(kind) {
  if (typeof Audio === 'undefined' || !SOUND_FILES[kind]) return null;
  let el = audioElements.get(kind);
  if (!el) {
    el = new Audio(SOUND_FILES[kind]);
    el.preload = 'auto';
    el.playsInline = true;
    el.setAttribute('playsinline', '');
    el.volume = SOUND_VOLUMES[kind] ?? 0.3;
    audioElements.set(kind, el);
  }
  return el;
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
  configureIosAudioSession();
  ensureIosHapticSwitch();
  unlockWebAudio();
  if (audioUnlocked) return;
  try {
    Object.keys(SOUND_FILES)
      .filter((k) => k !== 'attune')
      .forEach((k) => getAudioElement(k));
    const primer = getAudioElement('swap');
    if (primer) {
      const prevVol = primer.volume;
      primer.volume = 0;
      const p = primer.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          primer.pause();
          primer.currentTime = 0;
          primer.volume = prevVol;
          audioUnlocked = true;
        }).catch(() => {
          primer.volume = prevVol;
        });
      } else {
        primer.volume = prevVol;
        audioUnlocked = true;
      }
    }
  } catch {
    // Will retry on next user interaction
  }
}

if (typeof window !== 'undefined') {
  configureIosAudioSession();
  const handleGestureUnlock = () => {
    // Always re-unlock if Web Audio is suspended/interrupted (common after iOS lock/background)
    if (!audioUnlocked || !webAudioUnlocked || (sharedAudioCtx && sharedAudioCtx.state !== 'running')) {
      primeAudioOnFirstGesture();
    }
  };
  window.addEventListener('pointerdown', handleGestureUnlock, { capture: true, passive: true });
  window.addEventListener('touchstart', handleGestureUnlock, { capture: true, passive: true });
  window.addEventListener('click', handleGestureUnlock, { capture: true, passive: true });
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
      if (iosHapticInput && typeof iosHapticInput.checked === 'boolean') {
        // Keep toggling naturally for crisp Taptic pulses
      }
    }
  } catch {
    // Unsupported device
  }
}

function playSoundFile(kind) {
  if (!SOUND_FILES[kind]) return; // Haptic-only event (e.g. 'tap', 'modal')
  configureIosAudioSession();

  const now = performance.now ? performance.now() : Date.now();
  const minGap = SOUND_COOLDOWNS[kind] ?? 180;
  const last = lastPlayedAt.get(kind) ?? 0;
  if (now - last < minGap) return;
  lastPlayedAt.set(kind, now);

  const el = getAudioElement(kind);
  if (!el) return;
  try {
    el.pause();
    el.currentTime = 0;
    el.volume = SOUND_VOLUMES[kind] ?? 0.3;
    if (PITCH_JITTER_KINDS.has(kind)) {
      el.playbackRate = 0.975 + Math.random() * 0.05;
    } else {
      el.playbackRate = 1.0;
    }
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch {
    // Safely ignore playback errors
  }
}

export function triggerImmersive(kind, enabled) {
  if (!enabled) return;

  // 1. Synchronous haptic pulse (subtle for routine UI, expressive for rituals)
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

  // 2. Refined spatial 8D sound (strictly skipped for 'tap' and 'modal'!)
  playSoundFile(kind);
}

let attuneFadeTimer = null;

/**
 * Starts the 10-second 8D spatial meditation sound (must be called inside user gesture on iOS).
 * Supports loop=true for indeterminate waits like Gemini AI generation.
 */
export function startAttuneAudio(enabled, { loop = false } = {}) {
  if (!enabled) return;
  configureIosAudioSession();
  if (attuneFadeTimer) {
    window.clearInterval(attuneFadeTimer);
    attuneFadeTimer = null;
  }
  const el = getAudioElement('attune');
  if (!el) return;
  try {
    el.pause();
    el.loop = Boolean(loop);
    el.currentTime = 0;
    el.playbackRate = 1.0;
    el.volume = SOUND_VOLUMES.attune ?? 0.4;
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  } catch {
    // Safely ignore playback errors
  }
}

/**
 * Gracefully fades out and stops the 8D meditation sound.
 */
export function stopAttuneAudio({ fadeMs = 420 } = {}) {
  if (attuneFadeTimer) {
    window.clearInterval(attuneFadeTimer);
    attuneFadeTimer = null;
  }
  const el = audioElements.get('attune');
  if (!el || el.paused) return;

  if (!fadeMs || fadeMs <= 0) {
    try {
      el.pause();
      el.currentTime = 0;
      el.loop = false;
      el.volume = SOUND_VOLUMES.attune ?? 0.4;
    } catch {
      // Ignore
    }
    return;
  }

  const startVol = el.volume;
  const steps = 12;
  const stepMs = Math.max(16, Math.round(fadeMs / steps));
  let step = 0;
  attuneFadeTimer = window.setInterval(() => {
    step += 1;
    const nextVol = Math.max(0, startVol * (1 - step / steps));
    try {
      el.volume = nextVol;
      if (step >= steps) {
        window.clearInterval(attuneFadeTimer);
        attuneFadeTimer = null;
        el.pause();
        el.currentTime = 0;
        el.loop = false;
        el.volume = SOUND_VOLUMES.attune ?? 0.4;
      }
    } catch {
      window.clearInterval(attuneFadeTimer);
      attuneFadeTimer = null;
    }
  }, stepMs);
}

const cardBufferCache = new Map();
let activeCardSource = null;
let activeCardGain = null;
let activeCardId = null;
let cardAmbientToken = 0;

/**
 * Builds a sample-accurate, mathematically seamless looping AudioBuffer by:
 * 1. Trimming any AAC encoder priming silence at the start/end.
 * 2. Applying a short 140ms equal-power crossfade across the loop boundary.
 */
function buildSeamlessLoopBuffer(ctx, rawBuffer) {
  const sr = rawBuffer.sampleRate;
  const numCh = rawBuffer.numberOfChannels;
  const totalLen = rawBuffer.length;
  const ch0 = rawBuffer.getChannelData(0);

  // Trim ONLY small AAC encoder priming/padding silence (max 120ms each side)
  // so intentional meditative silence in sparse cards (stop, isolation, space) is preserved!
  const thr = 0.0004;
  const maxTrim = Math.floor(0.12 * sr);
  let start = 0;
  while (start < Math.min(maxTrim, totalLen) && Math.abs(ch0[start]) < thr) start += 1;
  let end = totalLen - 1;
  const minEnd = Math.max(start, totalLen - 1 - maxTrim);
  while (end > minEnd && Math.abs(ch0[end]) < thr) end -= 1;

  // Fallback if buffer looks too short after trim
  const trimmedLen = end - start + 1;
  const useStart = trimmedLen > sr * 4 ? start : 0;
  const useLen = trimmedLen > sr * 4 ? trimmedLen : totalLen;

  // Equal-power 140ms crossfade folded from the tail into the head
  const xf = Math.min(Math.floor(0.14 * sr), Math.floor(useLen * 0.1));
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
      const headSample = src[useStart + i];
      const tailSample = src[useStart + outLen + i];
      dst[i] = headSample * fadeIn + tailSample * fadeOut;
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

const CARD_AUDIO_VERSION = 'm1';
const pendingCardLoads = new Map();

function cardIdToSuitAudioKey(cardId) {
  const id = String(cardId || '').toLowerCase();
  if (id.startsWith('b')) return 'wands';
  if (id.startsWith('c')) return 'cups';
  if (id.startsWith('e')) return 'swords';
  if (id.startsWith('d')) return 'coins';
  return 'major';
}

// Gentle pentatonic micro-ratios so every card feels harmonically unique without harsh pitch shifts
const CARD_PITCH_RATIOS = [0.935, 0.96, 0.985, 1.0, 1.025, 1.05, 1.075];

function cardIdToPlaybackRate(cardId) {
  const numMatch = String(cardId || '').match(/\d+/);
  const n = numMatch ? parseInt(numMatch[0], 10) : 0;
  return CARD_PITCH_RATIOS[n % CARD_PITCH_RATIOS.length] || 1.0;
}

function fetchAndDecodeSuit(ctx, suitKey) {
  if (cardBufferCache.has(suitKey)) return Promise.resolve(cardBufferCache.get(suitKey));
  if (pendingCardLoads.has(suitKey)) return pendingCardLoads.get(suitKey);
  const url = `/sounds/suits/${suitKey}.wav?v=${CARD_AUDIO_VERSION}`;
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error('Audio fetch failed');
      return res.arrayBuffer();
    })
    .then((ab) => decodeAudioBuffer(ctx, ab))
    .then((rawBuf) => {
      const seamless = buildSeamlessLoopBuffer(ctx, rawBuf);
      cardBufferCache.set(suitKey, seamless);
      pendingCardLoads.delete(suitKey);
      return seamless;
    })
    .catch((err) => {
      pendingCardLoads.delete(suitKey);
      throw err;
    });
  pendingCardLoads.set(suitKey, promise);
  return promise;
}

export function preloadCardAmbient(cardId) {
  if (!cardId) return;
  const suitKey = cardIdToSuitAudioKey(cardId);
  if (cardBufferCache.has(suitKey)) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  fetchAndDecodeSuit(ctx, suitKey).catch(() => {});
}

/**
 * Starts the truly gapless 8D spatial ambient loop tailored to the card's Tarot suit/element
 * with subtle per-card pentatonic tuning. Uses Web Audio API (AudioBufferSourceNode + GainNode)
 * so looping has ZERO gap/cut and fade-in/fade-out work natively on iOS Safari.
 */
export function startCardAmbient(cardId, enabled) {
  if (!enabled || !cardId) return;
  configureIosAudioSession();
  const ctx = unlockWebAudio();
  if (!ctx) return;

  const suitKey = cardIdToSuitAudioKey(cardId);

  if (activeCardId === cardId && (activeCardSource || pendingCardLoads.has(suitKey))) {
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    return;
  }

  stopActiveCardNodes(240);
  activeCardId = cardId;

  const token = (cardAmbientToken += 1);

  const launchBuffer = (loopBuf) => {
    if (token !== cardAmbientToken || activeCardId !== cardId) return;
    try {
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
      const source = ctx.createBufferSource();
      source.buffer = loopBuf;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = loopBuf.duration;
      source.playbackRate.value = cardIdToPlaybackRate(cardId);

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      const targetVol = 0.44;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(targetVol, now + 0.28);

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
  };

  if (cardBufferCache.has(suitKey)) {
    launchBuffer(cardBufferCache.get(suitKey));
    return;
  }

  fetchAndDecodeSuit(ctx, suitKey)
    .then(launchBuffer)
    .catch(() => {
      if (token === cardAmbientToken && activeCardId === cardId) {
        activeCardId = null;
      }
    });
}

/**
 * Smoothly fades out (via Web Audio GainNode — works on iOS Safari) and stops the card loop.
 */
export function stopCardAmbient({ fadeMs = 620 } = {}) {
  cardAmbientToken += 1;
  activeCardId = null;
  stopActiveCardNodes(fadeMs);
}
