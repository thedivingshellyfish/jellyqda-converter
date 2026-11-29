/**
 * sqlite/varint.js – SQLite variable-length integer (big-endian, 7 bits per
 * byte, high bit = "more bytes follow").
 *
 * Only for 0 ≤ n < 2^56, which covers all sizes and rowids written here
 * (the special 9-byte form of SQLite is not needed).
 *
 * @param {number} n
 * @returns {number[]} 1–8 bytes
 */
function varint(n) {
  if (n < 0x80) return [n];
  const g = [];
  while (n > 0) { g.unshift(n % 128); n = Math.floor(n / 128); }
  return g.map((x, i) => i < g.length - 1 ? x | 0x80 : x);
}
