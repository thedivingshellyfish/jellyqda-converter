/**
 * xml/kid.js – first direct child element with a given local name.
 *
 * @param {Element|null} el
 * @param {string} name
 * @returns {Element|null}
 */
function kid(el, name) {
  return kids(el, name)[0] || null;
}
