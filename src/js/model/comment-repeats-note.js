/**
 * model/comment-repeats-note.js – is a selection's comment just a copy of
 * one of its notes?
 *
 * Some exporters write a passage memo twice: as <Description> of the
 * selection (so programs like QualCoder show it as an annotation) and as a
 * <NoteRef> to the same note. jellyqda's own export does this, with the
 * description "<title>: <text>". Without this check every such memo would
 * appear twice after conversion.
 *
 * @param {object} B    model builder state (needs B.P.noteByGuid)
 * @param {object} sel  selection from refi/read-text-source.js
 * @returns {boolean} true if the comment equals the text of a referenced
 *   note, or its "name: text"
 */
function commentRepeatsNote(B, sel) {
  const c = squash(sel.comment);
  return sel.notes.some((g) => {
    const n = B.P.noteByGuid.get(g);
    return !!n && (c === squash(n.text) || c === squash(n.name + ": " + n.text));
  });
}
