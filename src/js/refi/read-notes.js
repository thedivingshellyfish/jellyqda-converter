/**
 * refi/read-notes.js – read all memos (<Notes><Note>) of the project.
 *
 * The memo text is either inline (<PlainTextContent>) or in a separate
 * file (plainTextPath).
 *
 * <PlainTextSelection>s inside a note are kept in `sels`. QualCoder exports
 * passage annotations this way: the note holds the position, the document
 * points to the note with a <NoteRef> (see model/add-source.js). All other
 * selections inside notes can't be represented in jellyqda and are counted
 * in a warning at the end (model/build-model.js).
 *
 * `used` is set later by model/add-note-memo.js; memos that are never
 * referenced end up as project memos (see model/build-model.js).
 *
 * @param {Element} root
 * @param {Map|null} zip
 * @param {string[]} notes  warning list
 * @returns {Promise<Map<string, {name, text, created, sels, used, anchored}>>}
 *   by GUID; sels = [{s, e}] in REFI-QDA counting
 */
async function readNotes(root, zip, notes) {
  const noteByGuid = new Map();
  for (const n of kids(kid(root, "Notes"), "Note")) {
    let t = txt(kid(n, "PlainTextContent"));
    if (!t && attr(n, "plainTextPath")) {
      t = ((await readInternalFile(zip, attr(n, "plainTextPath"), attr(n, "name"), notes)) || "").trim();
    }
    noteByGuid.set(attr(n, "guid"), {
      name: attr(n, "name") || "",
      text: t || txt(kid(n, "Description")),
      created: attr(n, "creationDateTime") || attr(n, "modifiedDateTime"),
      sels: kids(n, "PlainTextSelection").map((s) => ({ s: +attr(s, "startPosition"), e: +attr(s, "endPosition") })),
      used: false,
      anchored: false
    });
  }
  return noteByGuid;
}
