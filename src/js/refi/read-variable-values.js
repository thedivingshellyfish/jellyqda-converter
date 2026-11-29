/**
 * refi/read-variable-values.js – read <VariableValue> children of an element.
 *
 * Works for sources and cases. The value element's name depends on the
 * type (TextValue, IntegerValue, BooleanValue, …) – any child whose name
 * ends in "Value" is accepted and stored as text.
 *
 * @param {Element} el
 * @param {Map<string, string>} varByGuid  from refi/read-variable-names.js
 * @returns {Object<string, string>} variable name -> value
 */
function readVariableValues(el, varByGuid) {
  const out = {};
  for (const vv of kids(el, "VariableValue")) {
    const ref = attr(kid(vv, "VariableRef"), "targetGUID");
    const valEl = Array.from(vv.children).find((c) => /Value$/.test(c.localName));
    if (ref && valEl) out[varByGuid.get(ref) || ref] = valEl.textContent.trim();
  }
  return out;
}
