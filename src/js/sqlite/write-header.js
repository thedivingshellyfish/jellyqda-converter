/**
 * sqlite/write-header.js – the 100-byte database header on page 1.
 *
 * See https://sqlite.org/fileformat2.html#the_database_header. Only
 * non-zero fields are set; everything else (free list, auto-vacuum, user
 * version, application id) stays 0.
 *
 * @param {object} pager  (page 1 is modified; total page count is taken
 *                        from the pager, so call this last)
 */
function writeHeader(pager) {
  const p1 = pager.pages[0], h = new DataView(p1.buffer);
  UTF8.encodeInto("SQLite format 3\u0000", p1);
  h.setUint16(16, PAGE_SIZE);
  p1[18] = 1; p1[19] = 1;            // file format write/read version: legacy (no WAL)
  p1[20] = 0;                        // reserved bytes per page
  p1[21] = 64; p1[22] = 32; p1[23] = 32;  // payload fractions (fixed values)
  h.setUint32(24, 1);                // file change counter
  h.setUint32(28, pager.pages.length);  // database size in pages
  h.setUint32(40, 1);                // schema cookie
  h.setUint32(44, 4);                // schema format 4 (needed for serial types 8/9)
  h.setUint32(56, 1);                // text encoding: UTF-8
  h.setUint32(92, 1);                // version-valid-for (= change counter)
  h.setUint32(96, SQLITE_VERSION);
}
