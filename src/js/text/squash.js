/**
 * text/squash.js – normalise a string for fuzzy comparison.
 *
 * Unifies line breaks, Unicode form (NFC) and all whitespace runs, so that
 * a MAXQDA excerpt and the text at the computed position can be compared
 * even if the exporter changed spaces or line breaks.
 *
 * @param {string} s
 * @returns {string}
 */
function squash(s) {
  return s.replace(/\r\n?/g, "\n").normalize("NFC").replace(/\s+/g, " ").trim();
}
