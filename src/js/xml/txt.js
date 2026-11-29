/**
 * xml/txt.js – trimmed text content of an element.
 *
 * @param {Element|null} el
 * @returns {string} "" for a missing element
 */
function txt(el) {
  return el ? el.textContent.trim() : "";
}
