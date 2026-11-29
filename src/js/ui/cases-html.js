/**
 * ui/cases-html.js – list of the converted cases with their members
 * (whole documents and passages) and variables.
 *
 * @param {object} M
 * @returns {string} HTML ("" without cases)
 */
function casesHtml(M) {
  if (!M.caseRows.length) return "";
  return "<h4>" + TX.cases + '</h4><div class="list">' + M.caseRows.map((c) => {
    const m = M.caseMemberRows.filter((r) => r.case_id === c.id);
    const docs = m.filter((r) => r.start === null).length, pas = m.length - docs;
    const vars = JSON.parse(c.meta_json).variables;
    return '<div class="li"><span class="t"><b>' + esc(c.name) + "</b><small>" + TX.caseMembers(docs, pas)
      + (vars ? " · " + esc(Object.entries(vars).map(([k, v]) => k + ": " + v).join(", ")) : "") + "</small></span></div>";
  }).join("") + "</div>";
}
