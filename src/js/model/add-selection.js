/**
 * model/add-selection.js – convert one REFI-QDA selection of a document.
 *
 * A selection can carry several codings, a comment and note references:
 *   - each coding        -> a row in `codings` (comment becomes its memo)
 *   - comment, no coding -> a passage memo (unless it only repeats one of
 *                           the notes, see model/comment-repeats-note.js)
 *   - each <NoteRef>     -> a passage memo
 * Codings on unknown codes are counted in B.nocode.
 *
 * @param {object} B       model builder state
 * @param {object} sel     selection from refi/read-text-source.js
 * @param {number[]|null} p  converted [start, end] (text/convert-text.js)
 * @param {number} sourceId  row id of the document
 * @returns {boolean} false if the selection had content but lies outside
 *                    the text (caller counts these for a note)
 */
function addSelection(B, sel, p, sourceId) {
  if (!p) return !(sel.codes.length || sel.notes.length);

  sel.codes.forEach((g) => {
    const c = B.P.codeByGuid.get(g), cid = c && B.codeId.get(c);
    if (!cid) { B.nocode++; return; }
    B.codingRows.push({ id: B.codingRows.length + 1, source_id: sourceId, code_id: cid, start: p[0], end: p[1], memo: sel.comment || "", paraphrase: "", generalization: "" });
    B.srcRows[sourceId - 1].codings++;
  });
  if (!sel.codes.length && sel.comment && !commentRepeatsNote(B, sel)) {
    addMemoRow(B, { text_: sel.comment, created_at: sel.created || B.t, kind: "passage", source_id: sourceId, start: p[0], end: p[1], updated_at: sel.created || B.t });
  }
  sel.notes.forEach((g) => addNoteMemo(B, g, "passage", { source_id: sourceId, start: p[0], end: p[1] }));
  return true;
}
