/**
 * ui/byid.js – shorthand for document.getElementById.
 *
 * Element ids are defined in src/converter-body.html.
 *
 * @param {string} id
 * @returns {HTMLElement|null}
 */
function $(id) {
  return document.getElementById(id);
}
