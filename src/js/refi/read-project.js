/**
 * refi/read-project.js – step 1 of the pipeline: REFI-QDA file -> plain JS.
 *
 * Pipeline overview (see ui/handle-file.js):
 *   readProject(file)  -> P  (this file: what is in the export)
 *   buildModel(P)      -> M  (model/build-model.js: jellyqda table rows)
 *   sqliteBytes(M)     -> Uint8Array (sqlite/sqlite-bytes.js: the file)
 *
 * The order of the reading steps matters only for the order of the
 * warnings in `notes`.
 *
 * @param {File} file
 * @returns {Promise<object>} P = {
 *   kind: "project"|"codebook", projName, origin, projDesc, projNotes[],
 *   codes[], codeByGuid, noteByGuid, sources[], notes[] }
 */
async function readProject(file) {
  const notes = [];
  const { doc, zip } = await loadProjectDocument(file);
  const root = doc.documentElement;

  const { codes, codeByGuid } = readCodes(root);
  const noteByGuid = await readNotes(root, zip, notes);
  const varByGuid = readVariableNames(root);

  const ctx = { zip, notes, varByGuid, sources: [], srcByGuid: new Map() };
  await readSources(root, ctx);
  applyCases(root, ctx.srcByGuid, varByGuid, notes);
  applySets(root, ctx.srcByGuid, notes);
  noteUnsupported(root, notes);

  return {
    kind: root.localName === "CodeBook" ? "codebook" : "project",
    projName: attr(root, "name") || file.name.replace(/\.[^.]+$/, ""),
    origin: attr(root, "origin") || "",
    projDesc: txt(kid(root, "Description")),
    projNotes: noteRefs(root),
    codes, codeByGuid, noteByGuid, sources: ctx.sources, notes
  };
}
