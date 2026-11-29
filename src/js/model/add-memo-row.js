/**
 * model/add-memo-row.js – append one row to the jellyqda table `memos`.
 *
 * Fills in the defaults so that every row has all columns of
 * sqlite/schema.js in the same order. `kind` is one of
 * "project" | "document" | "code" | "passage"; passages also have
 * source_id + start/end, document memos source_id, code memos code_id.
 *
 * @param {object} B  model builder state (appends to B.memoRows)
 * @param {object} f  { text_, created_at, kind, updated_at, [title],
 *                      [source_id], [code_id], [start], [end] }
 */
function addMemoRow(B, f) {
  B.memoRows.push({
    id: B.memoRows.length + 1,
    text_: f.text_,
    created_at: f.created_at,
    kind: f.kind,
    title: f.title === undefined ? "" : f.title,
    source_id: f.source_id === undefined ? null : f.source_id,
    code_id: f.code_id === undefined ? null : f.code_id,
    start: f.start === undefined ? null : f.start,
    end: f.end === undefined ? null : f.end,
    updated_at: f.updated_at
  });
}
