/**
 * model/build-cases.js – REFI-QDA cases -> jellyqda cases.
 *
 * Rows for the tables `cases` (name, description, variables in meta_json
 * as {"variables": {...}}, like qda_case_set_var()) and `case_members`
 * (a whole document: start/end NULL; a passage: start/end in jellyqda
 * counting, from B.selPos filled by model/add-source.js).
 *
 * Nothing is dropped silently:
 *   - a case without any document is still created (name, description,
 *     variables) and named in a warning; for QualCoder files the warning
 *     says why (QualCoder does not export which text documents belong to a
 *     case) – TX.w.casesEmpty / casesQc
 *   - members pointing to an unknown document or selection are counted
 *     (TX.w.casesLost)
 * Case names are unique in jellyqda: duplicates get " (2)", " (3)", …
 *
 * @param {object} B  model builder state (needs P.cases, P.srcByGuid, srcId, selPos)
 */
function buildCases(B) {
  const names = new Set(), empty = [];
  let lost = 0;
  B.caseRows = []; B.caseMemberRows = [];
  for (const c of B.P.cases) {
    const base = c.name.trim() || TX.noname;
    let name = base, k = 2;
    while (names.has(name)) name = base + " (" + k++ + ")";
    names.add(name);
    const id = B.caseRows.length + 1;
    const meta = Object.keys(c.vars).length ? { variables: c.vars } : {};
    B.caseRows.push({ id, name, description: c.desc || "", meta_json: JSON.stringify(meta) });
    const seen = new Set();
    const member = (source_id, start, end) => {
      const key = source_id + ":" + start + ":" + end;
      if (seen.has(key)) return;
      seen.add(key);
      B.caseMemberRows.push({ id: B.caseMemberRows.length + 1, case_id: id, source_id, start, end });
    };
    for (const g of c.docs) {
      const sid = B.srcId.get(g);
      if (sid) member(sid, null, null); else lost++;
    }
    for (const g of c.sels) {
      const p = B.selPos.get(g);
      if (p) member(p.source_id, p.start, p.end); else lost++;
    }
    if (!seen.size) empty.push(name);
  }
  if (empty.length) {
    B.notes.push(TX.w.casesEmpty(empty));
    if (/^QualCoder/i.test(B.origin)) B.notes.push(TX.w.casesQc);
  }
  if (lost) B.notes.push(TX.w.casesLost(lost));
}
