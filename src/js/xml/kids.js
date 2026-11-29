/**
 * xml/kids.js – direct child elements with a given local name.
 *
 * REFI-QDA files use XML namespaces; comparing `localName` ignores the
 * prefix. Only direct children are returned (not grandchildren), which
 * matters for nested <Code> elements.
 *
 * @param {Element|null} el   parent (null is allowed and gives [])
 * @param {string} name       local element name, e.g. "Code"
 * @returns {Element[]}
 */
function kids(el, name) {
  return el ? Array.from(el.children).filter((c) => c.localName === name) : [];
}
