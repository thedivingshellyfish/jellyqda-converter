/**
 * model/build-model.js – step 2 of the pipeline: REFI-QDA data -> jellyqda rows.
 *
 * Input is P from refi/read-project.js. Output M holds one array of row
 * objects per jellyqda table (columns: see sqlite/schema.js) plus data for
 * the preview in the UI.
 *
 * All helpers share one builder state object B:
 *   P, t (timestamp), origin, fileName, notes[]   – input / settings
 *   codeRows[], codeId (Map code -> id)           – model/build-code-rows.js
 *   srcRows[], codingRows[], memoRows[]           – filled by add-source.js …
 *   usedNames, nVars (Set), nocode, check         – bookkeeping
 *
 * Memo order: per document (passages, description, document notes), then
 * code notes, project description, project notes, and finally all notes
 * nobody referenced (as project memos, so nothing gets lost).
 *
 * @param {object} P         from readProject()
 * @param {string} fileName  name of the uploaded file (for metadata)
 * @returns {Promise<object>} M = { srcRows, codeRows, codingRows, memoRows,
 *   events, notes, nVars, check: {checked, ok, shifted}, outName, origin }
 */
async function buildModel(P, fileName) {
  const B = {
    P, fileName, t: now(), notes: P.notes.slice(),
    origin: (P.origin || "REFI-QDA").trim(),
    srcRows: [], codingRows: [], memoRows: [],
    usedNames: new Set(), nVars: new Set(), nocode: 0,
    check: { checked: 0, ok: 0, shifted: null }
  };

  buildCodeRows(B);
  for (const s of P.sources) await addSource(B, s);
  if (B.nocode) B.notes.push(TX.w.nocode(B.nocode));

  B.codeRows.forEach((c) => c.src.notes.forEach((g) => addNoteMemo(B, g, "code", { code_id: c.id })));
  if (P.projDesc) addMemoRow(B, { text_: P.projDesc, created_at: B.t, kind: "project", title: TX.projMemo, updated_at: B.t });
  P.projNotes.forEach((g) => addNoteMemo(B, g, "project", {}));
  for (const [, n] of P.noteByGuid) {
    if (!n.used && n.text) {
      n.used = true;
      addMemoRow(B, { text_: n.text, created_at: n.created || B.t, kind: "project", title: n.name, updated_at: n.created || B.t });
    }
  }

  // selections inside notes that did not become passage memos are lost
  let noteSels = 0;
  for (const [, n] of P.noteByGuid) if (!n.anchored) noteSels += n.sels.length;
  if (noteSels) B.notes.push(TX.w.notesel(noteSels));

  B.outName = outputFileName(P.projName);
  const events = buildEvents(B);
  return {
    srcRows: B.srcRows, codeRows: B.codeRows, codingRows: B.codingRows, memoRows: B.memoRows,
    events, notes: B.notes, nVars: B.nVars.size, check: B.check, outName: B.outName, origin: B.origin
  };
}
