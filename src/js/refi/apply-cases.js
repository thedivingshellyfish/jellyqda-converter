/**
 * refi/apply-cases.js – turn <Cases> into document variables.
 *
 * jellyqda has no cases. Instead, every document of a case gets the case's
 * variable values plus a variable "Case" (TX.vCase) with the case name.
 *
 * @param {Element} root
 * @param {Map<string, object>} srcByGuid  sources read so far (modified)
 * @param {Map<string, string>} varByGuid
 */
function applyCases(root, srcByGuid, varByGuid) {
  for (const c of kids(kid(root, "Cases"), "Case")) {
    const v = readVariableValues(c, varByGuid), cname = attr(c, "name");
    for (const r of kids(c, "SourceRef")) {
      const src = srcByGuid.get(attr(r, "targetGUID"));
      if (src) {
        Object.assign(src.vars, v);
        if (cname) src.vars[TX.vCase] = cname;
      }
    }
  }
}
