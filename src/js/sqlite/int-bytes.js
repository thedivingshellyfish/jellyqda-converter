/**
 * sqlite/int-bytes.js – signed integer as n big-endian bytes (two's complement).
 *
 * Uses arithmetic instead of bit operations, so it also works for 6- and
 * 8-byte integers beyond 32 bits (up to Number.MAX_SAFE_INTEGER).
 *
 * @param {number} v  integer
 * @param {number} n  number of bytes (1, 2, 3, 4, 6 or 8)
 * @returns {number[]}
 */
function intBytes(v, n) {
  const b = [];
  let x = v < 0 ? 2 ** (8 * n) + v : v;
  for (let i = 0; i < n; i++) { b.unshift(x % 256); x = Math.floor(x / 256); }
  return b;
}
