/**
 * model/build-events.js – rows for the jellyqda audit trail (table `events`).
 *
 * Only system events that undo in jellyqda ignores: project creation, one
 * "import" per document (like jellyqda's own importer) and a summary
 * "qdpx_convert" event including all notes. Shown in R with
 * qda_export("audit").
 *
 * @param {object} B  model builder state (needs srcRows, codeRows, …)
 * @returns {object[]} events with ids 1, 2, 3, …
 */
function buildEvents(B) {
  const t = B.t, events = [];
  events.push({ action: "project_create", details: JSON.stringify({ file: B.outName }), created_at: t });
  B.srcRows.forEach((s) => events.push({
    action: "import",
    details: JSON.stringify({ source_id: s.id, file: s.name, format: s.format, chars: s.chars, sha256: JSON.parse(s.meta_json).sha256, warning: false, converted_from: B.origin }),
    created_at: t
  }));
  events.push({
    action: "qdpx_convert",
    details: JSON.stringify({ file: B.fileName, origin: B.origin, sources: B.srcRows.length, codes: B.codeRows.length, codings: B.codingRows.length, memos: B.memoRows.length, cases: B.caseRows.length, notes: B.notes, desc: TX.conv + " " + B.fileName }),
    created_at: t
  });
  events.forEach((e, i) => e.id = i + 1);
  return events;
}
