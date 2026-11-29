/**
 * refi/read-notes.js – read all memos (<Notes><Note>) of the project.
 *
 * The memo text is either inline (<PlainTextContent>) or in a separate
 * file (plainTextPath). Codings inside memos (<PlainTextSelection>) can't be
 * represented in jellyqda and only produce a warning.
 *
 * `used` is set later by model/add-note-memo.js; memos that are never
 * referenced end up as project memos (see model/build-model.js).
 *
 * @param {Element} root
 * @param {Map|null} zip
 * @param {string[]} notes  warning list
 * @returns {Promise<Map<string, {name, text, created, used}>>} by GUID
 */
async function readNotes(root, zip, notes) {
  const noteByGuid = new Map();
  for (const n of kids(kid(root, "Notes"), "Note")) {
    let t = txt(kid(n, "PlainTextContent"));
    if (!t && attr(n, "plainTextPath")) {
      t = ((await readInternalFile(zip, attr(n, "plainTextPath"), attr(n, "name"), notes)) || "").trim();
    }
    const sel = kids(n, "PlainTextSelection").length;
    if (sel) notes.push(TX.w.notesel(sel));
    noteByGuid.set(attr(n, "guid"), {
      name: attr(n, "name") || "",
      text: t || txt(kid(n, "Description")),
      created: attr(n, "creationDateTime") || attr(n, "modifiedDateTime"),
      used: false
    });
  }
  return noteByGuid;
}
