/**
 * xml/note-refs.js – GUIDs of all <NoteRef> children of an element.
 *
 * In REFI-QDA, memos ("Notes") are stored once under <Notes> and attached to
 * projects, codes, sources and selections by <NoteRef targetGUID="…"/>.
 *
 * @param {Element|null} el
 * @returns {(string|null)[]}
 */
function noteRefs(el) {
  return kids(el, "NoteRef").map((r) => attr(r, "targetGUID"));
}
