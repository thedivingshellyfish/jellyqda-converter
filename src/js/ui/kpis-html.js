/**
 * ui/kpis-html.js – the five counters at the top of the result
 * (documents, codes, codings, memos, variables; labels in TX.k).
 *
 * @param {object} M
 * @returns {string} HTML
 */
function kpisHtml(M) {
  return '<div class="kpis5">' + [M.srcRows.length, M.codeRows.length, M.codingRows.length, M.memoRows.length, M.nVars]
    .map((v, i) => "<div><b>" + v + "</b><span>" + TX.k[i] + "</span></div>").join("") + "</div>";
}
