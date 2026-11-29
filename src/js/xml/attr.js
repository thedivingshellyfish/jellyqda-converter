/**
 * xml/attr.js – value of an attribute, or null if element/attribute missing.
 *
 * @param {Element|null} el
 * @param {string} a  attribute name
 * @returns {string|null}
 */
function attr(el, a) {
  return el && el.hasAttribute(a) ? el.getAttribute(a) : null;
}
