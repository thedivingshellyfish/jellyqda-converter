/**
 * ui/code-path.js – full path of a code, e.g. "Topic / Sub-topic".
 *
 * @param {object[]} codeRows  M.codeRows (row of id n is codeRows[n - 1])
 * @param {number} id
 * @returns {string}
 */
function codePath(codeRows, id) {
  const r = codeRows[id - 1];
  return r.parent_id ? codePath(codeRows, r.parent_id) + " / " + r.label : r.label;
}
