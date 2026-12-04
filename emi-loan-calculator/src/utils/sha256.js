/*
 * sha256.js
 * ----------------------------------------------------------------
 * ADDED FEATURE: Login and Registration (demo authentication)
 *
 * A small SHA-256 hash function written in plain JavaScript.
 * A hash turns text into a fixed-length code that cannot easily be turned
 * back into the text. We use it so that the demo does not store passwords
 * as readable text in localStorage.
 *
 * Why not the browser's built-in crypto.subtle? It only works on secure
 * pages (https or localhost) and it is asynchronous. This version works
 * everywhere and keeps the code simple. It is checked against Node's
 * built-in crypto in tests/auth.test.js.
 *
 * sha256Hex("abc") -> "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
 */

// SHA-256 constants. They are defined as the fractional parts of the square
// roots (start values) and cube roots (round values) of the first primes.
function buildConstants() {
  const roundConstants = [];
  const startValues = [];
  const fraction = (x) => ((x - Math.floor(x)) * 4294967296) | 0;

  let candidate = 2;
  while (roundConstants.length < 64) {
    let isPrime = true;
    for (let divisor = 2; divisor * divisor <= candidate; divisor++) {
      if (candidate % divisor === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) {
      if (startValues.length < 8) startValues.push(fraction(Math.sqrt(candidate)));
      roundConstants.push(fraction(Math.cbrt(candidate)));
    }
    candidate++;
  }
  return { roundConstants, startValues };
}

const { roundConstants: K, startValues: INITIAL_HASH } = buildConstants();

// Rotate the bits of a 32-bit number to the right.
const rotateRight = (value, amount) =>
  (value >>> amount) | (value << (32 - amount));

export function sha256Hex(message) {
  // 1. Turn the text into bytes and add the padding SHA-256 requires.
  const bytes = Array.from(new TextEncoder().encode(message));
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const high = Math.floor(bitLength / 4294967296);
  const low = bitLength >>> 0;
  for (let shift = 24; shift >= 0; shift -= 8) bytes.push((high >>> shift) & 0xff);
  for (let shift = 24; shift >= 0; shift -= 8) bytes.push((low >>> shift) & 0xff);

  // 2. Process the bytes in blocks of 64.
  const hash = INITIAL_HASH.slice();
  const words = new Array(64);

  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const j = offset + i * 4;
      words[i] =
        ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) | 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotateRight(words[i - 15], 7) ^ rotateRight(words[i - 15], 18) ^ (words[i - 15] >>> 3);
      const s1 = rotateRight(words[i - 2], 17) ^ rotateRight(words[i - 2], 19) ^ (words[i - 2] >>> 10);
      words[i] = (words[i - 16] + s0 + words[i - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i++) {
      const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choose = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + choose + K[i] + words[i]) | 0;
      const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + majority) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    hash[0] = (hash[0] + a) | 0;
    hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0;
    hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0;
    hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0;
    hash[7] = (hash[7] + h) | 0;
  }

  // 3. Write the 8 numbers as one 64-character hex string.
  return hash.map((value) => (value >>> 0).toString(16).padStart(8, "0")).join("");
}
