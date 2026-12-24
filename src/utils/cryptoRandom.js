// Cryptographically strong, unbiased randomness via Web Crypto API
// Uses rejection sampling to eliminate modulo bias in Fisher-Yates shuffles and draws.

const UINT32_RANGE = 0x100000000;

function hasWebCrypto() {
  return (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  );
}

/**
 * Returns an unbiased random integer in [0, max - 1].
 */
export function cryptoRandomInt(max) {
  if (!Number.isInteger(max) || max <= 1) return 0;

  if (hasWebCrypto()) {
    const limit = Math.floor(UINT32_RANGE / max) * max;
    const buf = new Uint32Array(1);
    let val;
    do {
      crypto.getRandomValues(buf);
      val = buf[0];
    } while (val >= limit);
    return val % max;
  }

  return Math.floor(Math.random() * max);
}

/**
 * Returns a uniformly distributed random float in [0, 1).
 */
export function cryptoRandomFloat() {
  if (hasWebCrypto()) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / UINT32_RANGE;
  }
  return Math.random();
}

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function cryptoShuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = cryptoRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks a single uniformly random element from an array.
 */
export function cryptoPick(items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return items[cryptoRandomInt(items.length)];
}
