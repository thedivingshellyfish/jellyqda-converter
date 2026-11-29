/**
 * ui/docs-html.js – list of converted documents with size, number of
 * codings and variables.
 *
 * @param {object} M
 * @returns {string} HTML ("" if there are no documents, e.g. codebooks)
 */
function docsHtml(M) {
  if (!M.srcRows.length) return "";
  return "<h4>" + TX.docs + '</h4><div class="list">' + M.srcRows.map((s) => {
    const vars = JSON.parse(s.meta_json).variables;
    return '<div class="li"><span class="t"><b>' + esc(s.name) + "</b><small>" + TX.docChars(s.chars) + " · " + TX.docCod(s.codings)
      + (vars ? " · " + esc(Object.entries(vars).map(([k, v]) => k + ": " + v).join(", ")) : "") + "</small></span></div>";
  }).join("") + "</div>";
}
