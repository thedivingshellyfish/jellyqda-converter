/**
 * model/norm-color.js – normalise a REFI-QDA colour to "#RRGGBB".
 *
 * Accepts "#RRGGBB", "#AARRGGBB" (alpha is dropped) and both without "#".
 *
 * @param {string|null} c
 * @returns {string|null} upper-case "#RRGGBB", or null if not parseable
 */
function normColor(c) {
  if (!c) return null;
  const m = /^#?([0-9a-f]{8}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  const h = m[1].length === 8 ? m[1].slice(2) : m[1];   // #AARRGGBB -> #RRGGBB
  return "#" + h.toUpperCase();
}
