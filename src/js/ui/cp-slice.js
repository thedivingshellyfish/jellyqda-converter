/**
 * ui/cp-slice.js – cut a text by jellyqda positions.
 *
 * jellyqda positions count code points (not UTF-16 units), 1-based with an
 * inclusive end – so emoji etc. count as one character.
 *
 * @param {string} text
 * @param {number} s  start (1-based)
 * @param {number} e  end (inclusive)
 * @returns {string}
 */
function cpSlice(text, s, e) {
  return Array.from(text).slice(s - 1, e).join("");
}
