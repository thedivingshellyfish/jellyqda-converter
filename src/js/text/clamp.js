/**
 * text/clamp.js – limit a position to the range 0 … max.
 *
 * @param {number} p
 * @param {number} max
 * @returns {number}
 */
function clamp(p, max) {
  return Math.max(0, Math.min(max, p));
}
