/**
 * refi/apply-cases.js – turn <Cases> into document variables.
 *
 * jellyqda's cases (since 0.10) are not created yet. Instead, every document
 * of a case gets the case's variable values plus a variable "Case"
 * (TX.vCase) with the case name; in jellyqda, "Cases ..." ->
 * qda_cases_from_variable() turns them back into cases in one step.
 *
 * What can't be carried over this way is reported, never dropped silently:
 *   - cases without any document (<SourceRef>): name and variables would
 *     be lost. QualCoder exports text documents of a case this way (it
 *     writes <SourceRef> only for files with positions 0..0), so for its
 *     files the warning says so (TX.w.casesQc).
 *   - passages of a case (<SelectionRef>): not representable as a
 *     document variable.
 *
 * @param {Element} root
 * @param {Map<string, object>} srcByGuid  sources read so far (modified)
 * @param {Map<string, string>} varByGuid
 * @param {string[]} notes   warning list
 */
function applyCases(root, srcByGuid, varByGuid, notes) {
  const empty = [];
  let passages = 0;
  for (const c of kids(kid(root, "Cases"), "Case")) {
    const v = readVariableValues(c, varByGuid), cname = attr(c, "name");
    let docs = 0;
    for (const r of kids(c, "SourceRef")) {
      const src = srcByGuid.get(attr(r, "targetGUID"));
      if (src) {
        docs++;
        Object.assign(src.vars, v);
        if (cname) src.vars[TX.vCase] = cname;
      }
    }
    const sel = kids(c, "SelectionRef").length;
    passages += sel;
    if (!docs) empty.push(cname || TX.noname);
  }
  if (empty.length) {
    notes.push(TX.w.casesEmpty(empty));
    if (/^QualCoder/i.test(attr(root, "origin") || "")) notes.push(TX.w.casesQc);
  }
  if (passages) notes.push(TX.w.casesSel(passages));
}
