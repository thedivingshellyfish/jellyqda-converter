/**
 * refi/apply-sets.js – turn document sets into a variable.
 *
 * Each document gets a variable "Document set" (TX.vSet) listing the names
 * of all sets it belongs to, comma separated. Sets that only contain codes
 * have no equivalent in jellyqda and are counted in a note.
 *
 * @param {Element} root
 * @param {Map<string, object>} srcByGuid  (modified)
 * @param {string[]} notes  warning list
 */
function applySets(root, srcByGuid, notes) {
  let codeSets = 0;
  for (const st of kids(kid(root, "Sets"), "Set")) {
    const members = kids(st, "MemberSource");
    if (!members.length && kids(st, "MemberCode").length) { codeSets++; continue; }
    for (const m of members) {
      const src = srcByGuid.get(attr(m, "targetGUID"));
      if (src) src.vars[TX.vSet] = src.vars[TX.vSet] ? src.vars[TX.vSet] + ", " + attr(st, "name") : attr(st, "name");
    }
  }
  if (codeSets) notes.push(TX.w.codeset(codeSets));
}
