/**
 * model/add-note-memo.js – turn a referenced REFI-QDA note into a memo.
 *
 * Marks the note as used, so it is not added again as a loose project memo
 * at the end (model/build-model.js). Unknown GUIDs are ignored.
 *
 * @param {object} B      model builder state
 * @param {string} ref    note GUID (from a <NoteRef>)
 * @param {string} kind   memo kind, see model/add-memo-row.js
 * @param {object} extra  attachment: { source_id, start, end } / { code_id }
 */
function addNoteMemo(B, ref, kind, extra) {
  const n = B.P.noteByGuid.get(ref);
  if (!n) return;
  n.used = true;
  addMemoRow(B, Object.assign({ text_: n.text, created_at: n.created || B.t, kind, title: n.name, updated_at: n.created || B.t }, extra));
}
