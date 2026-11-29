/**
 * ui/esc.js – escape text for use in HTML (content and "…" attributes).
 *
 * Everything that comes from the user's file (code names, document names,
 * excerpts, notes) must go through esc() before it is put into innerHTML.
 *
 * @param {*} s
 * @returns {string}
 */
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
