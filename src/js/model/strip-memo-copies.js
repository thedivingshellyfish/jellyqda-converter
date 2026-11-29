/**
 * model/strip-memo-copies.js – remove copies of linked notes from the end of
 * a description.
 *
 * jellyqda (since 0.10.1) writes document, code and project memos twice: as
 * <Note>s linked by <NoteRef> and, because QualCoder only reads memos from
 * <Description>, also as text at the end of the description of the
 * document, code or project – one block per memo, "title: text" or just
 * the text, separated by a blank line. Without this check every such memo
 * would arrive twice (once as memo, once inside the description).
 *
 * Blocks are removed from the end as long as one equals a linked note
 * (its text, or "name: text"). Anything else stays untouched, e.g. a coding
 * guideline in front of the memos, or a description written by hand.
 *
 * @param {object}   B     model builder state (needs B.P.noteByGuid)
 * @param {string}   desc  the description
 * @param {string[]} refs  GUIDs of the notes linked to the same element
 * @returns {string} the description without the copies ("" if nothing is left)
 */
function stripMemoCopies(B, desc, refs) {
  if (!desc || !refs || !refs.length) return desc;
  const norm = (s) => String(s).replace(/\r\n?/g, "\n").trim();
  const copies = [];
  for (const g of refs) {
    const n = B.P.noteByGuid.get(g);
    if (!n || !n.text) continue;
    copies.push(norm(n.text));
    if (n.name) copies.push(norm(n.name + ": " + n.text));
  }
  copies.sort((a, b) => b.length - a.length);   // "title: text" before "text"
  let d = norm(desc), found = true;
  while (d && found) {
    found = false;
    for (const c of copies) {
      if (!c) continue;
      if (d === c) { d = ""; found = true; break; }
      if (d.endsWith("\n\n" + c)) { d = d.slice(0, d.length - c.length - 2).trim(); found = true; break; }
    }
  }
  return d;
}
