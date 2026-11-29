/**
 * ui/tree-html.js – the code tree of the preview as nested <ul>.
 *
 * Each code shows the number of codings of itself and all sub-codes.
 * Top-level codes use class "cf", sub-codes "sc" (CSS in shell-head.html /
 * converter-body.html); --fc carries the code colour.
 *
 * @param {object[]} rows        M.codeRows
 * @param {object[]} codingRows  M.codingRows
 * @returns {string} HTML
 */
function treeHtml(rows, codingRows) {
  const by = new Map();   // parent id (0 = top level) -> child rows
  rows.forEach((r) => { const k = r.parent_id || 0; if (!by.has(k)) by.set(k, []); by.get(k).push(r); });
  const cnt = new Map();  // code id -> own codings
  codingRows.forEach((c) => cnt.set(c.code_id, (cnt.get(c.code_id) || 0) + 1));
  const sum = (id) => (cnt.get(id) || 0) + (by.get(id) || []).reduce((a, r) => a + sum(r.id), 0);
  const rec = (pid, depth) => (by.get(pid) || []).map((r) =>
    '<li style="--fc:' + r.color + '"><span class="' + (depth ? "sc" : "cf") + '">' + esc(r.label) + '</span><span class="n">' + sum(r.id) + "</span>"
    + (by.has(r.id) ? "<ul>" + rec(r.id, depth + 1) + "</ul>" : "") + "</li>").join("");
  return '<ul class="tree">' + rec(0, 0) + "</ul>";
}
