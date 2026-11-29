/**
 * model/add-source.js – convert one document with all its selections.
 *
 * Creates the `sources` row (text normalised by text/convert-text.js,
 * metadata as JSON in meta_json, like jellyqda's own importer), then the
 * codings/memos of its selections and its document memos. Notes with their
 * own position (QualCoder annotations) become passage memos.
 * Duplicate document names get " (2)", " (3)", …
 *
 * Extra fields on the row that are not columns (chars, codings) are only
 * used for the preview in the UI.
 *
 * @param {object} B  model builder state
 * @param {object} s  source from refi/read-text-source.js
 */
async function addSource(B, s) {
  // Notes referenced by the document that carry exactly one position of
  // their own (QualCoder annotations) become passage memos: they are added
  // as extra selections so their positions are converted like all others.
  const anchored = s.notes.filter((g) => { const n = B.P.noteByGuid.get(g); return n && n.sels.length === 1 && !n.anchored; });
  anchored.forEach((g) => { B.P.noteByGuid.get(g).anchored = true; });
  const sels = s.sels.concat(anchored.map((g) => {
    const n = B.P.noteByGuid.get(g);
    return { s: n.sels[0].s, e: n.sels[0].e, name: "", comment: "", created: n.created, codes: [], notes: [g] };
  }));
  const cv = convertText(s.text, sels);
  B.check.checked += cv.shift.checked;
  B.check.ok += cv.shift.ok;
  const shifted = describeShift(cv.shift);
  if (shifted) B.check.shifted = shifted;

  let name = s.name, k = 2;
  while (B.usedNames.has(name)) name = s.name + " (" + k++ + ")";
  B.usedNames.add(name);

  const id = B.srcRows.length + 1;
  Object.keys(s.vars).forEach((v) => B.nVars.add(v));
  const meta = {
    file: name, original: null, sha256: await sha256(cv.text), encoding: "UTF-8", pages: null,
    format: s.format, imported_at: B.t, converted_from: B.origin, qdpx_file: B.fileName, variables: s.vars
  };
  if (!Object.keys(s.vars).length) delete meta.variables;
  B.srcRows.push({ id, name, format: s.format, frozen_text: cv.text, meta_json: JSON.stringify(meta), chars: cv.len, codings: 0 });

  let outside = 0;
  sels.forEach((sel, i) => { if (!addSelection(B, sel, cv.pos[i], id)) outside++; });
  // positions of all selections, for the passages of cases (model/build-cases.js)
  if (s.guid) B.srcId.set(s.guid, id);
  sels.forEach((sel, i) => { if (sel.guid && cv.pos[i]) B.selPos.set(sel.guid, { source_id: id, start: cv.pos[i][0], end: cv.pos[i][1] }); });
  if (outside) B.notes.push(TX.w.outside(name, outside));

  // the description without copies of the document's notes (strip-memo-copies.js)
  const desc = stripMemoCopies(B, s.desc, s.notes);
  if (desc) addMemoRow(B, { text_: desc, created_at: B.t, kind: "document", title: TX.descMemo, source_id: id, updated_at: B.t });
  s.notes.filter((g) => !anchored.includes(g)).forEach((g) => addNoteMemo(B, g, "document", { source_id: id }));
}
