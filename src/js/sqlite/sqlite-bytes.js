/**
 * sqlite/sqlite-bytes.js – step 3 of the pipeline: model -> .jellyqda file.
 *
 * Writes a valid SQLite 3 database without any library, following the
 * documented file format (https://sqlite.org/fileformat2.html): one table
 * b-tree per table (with overflow pages for long texts), sqlite_sequence for
 * AUTOINCREMENT, the automatic index of UNIQUE columns (AUTOINDEX in
 * sqlite/schema.js) and sqlite_master on page 1. Other indexes are not
 * written – jellyqda creates them on the first qda_open().
 *
 * Quick check of an output file:
 *   sqlite3 file.jellyqda "PRAGMA integrity_check"
 *
 * @param {object} M  model from model/build-model.js
 * @returns {Uint8Array} the complete file
 */
function sqliteBytes(M) {
  const pager = createPager();
  const master = [], seq = [];
  let rid = 1;

  for (const [name, key] of TABLE_ORDER) {
    const rows = M[key];
    // id is the rowid alias -> stored as NULL in the record
    const root = buildTree(pager, rows.map((r) => [r.id, COLS[name].map((c) => c === "id" ? null : r[c] === undefined ? null : r[c])]));
    master.push([rid++, ["table", name, name, root, SCHEMA[name]]]);
    const ai = AUTOINDEX[name];
    if (ai) master.push([rid++, ["index", ai.name, name, buildIndex(pager, rows.map((r) => ai.cols.map((c) => r[c]).concat([r.id]))), null]]);
    // root page of sqlite_sequence is only known later (-1 = placeholder)
    if (name === "sources") master.push([rid++, ["table", "sqlite_sequence", "sqlite_sequence", -1, "CREATE TABLE sqlite_sequence(name,seq)"]]);
    if (rows.length) seq.push([seq.length + 1, [name, rows[rows.length - 1].id]]);
  }

  const seqRoot = buildTree(pager, seq);
  master.forEach((m) => { if (m[1][3] === -1) m[1][3] = seqRoot; });
  buildTree(pager, master, true);
  writeHeader(pager);

  const out = new Uint8Array(pager.pages.length * PAGE_SIZE);
  pager.pages.forEach((p, i) => out.set(p, i * PAGE_SIZE));
  return out;
}
