/**
 * sqlite/build-index.js – write an index b-tree (e.g. the automatic index
 * of a UNIQUE column), bottom-up.
 *
 * Why: a UNIQUE constraint (cases.name in jellyqda) needs its index
 * "sqlite_autoindex_<table>_1" in the file. Without it SQLite can still
 * read the table, but the first INSERT reports "database disk image is
 * malformed".
 *
 * Unlike a table b-tree, an index b-tree keeps entries in its interior
 * pages too: between two child pages sits one entry that is larger than
 * everything left of it and smaller than everything right of it. So each
 * level is built from a list  child, entry, child, entry, …, child:
 * pages are packed greedily (leaves: 0x0a, interior: 0x02 with the last
 * child as right-most pointer), and the entry after each full page moves up
 * one level as separator.
 *
 * @param {object} pager
 * @param {Array<Array>} keys  one value array per row, e.g. [name, rowid];
 *   sorted here with SQLite's BINARY collation (bytes of the UTF-8 text)
 * @returns {number} root page number
 */
function buildIndex(pager, keys) {
  const PS = PAGE_SIZE;
  const cmp = (a, b) => {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const x = a[i], y = b[i];
      if (x === y) continue;
      if (typeof x === "number" && typeof y === "number") return x - y;
      const bx = UTF8.encode(String(x)), by = UTF8.encode(String(y));
      for (let j = 0; j < Math.min(bx.length, by.length); j++) if (bx[j] !== by[j]) return bx[j] - by[j];
      return bx.length - by.length;
    }
    return 0;
  };
  const payloads = keys.slice().sort(cmp).map(encodeRecord);

  // 1. leaves: greedy, one entry between two leaves goes up as separator
  let level = [];            // alternating {pg} and {payload}
  let cur = [], used = 8;
  const flushLeaf = () => {
    const pg = pager.alloc();
    writePage(pager, pg, 0x0a, cur.map((p) => indexCell(pager, p, null)));
    level.push({ pg });
    cur = []; used = 8;
  };
  for (let i = 0; i < payloads.length; i++) {
    const size = 2 + indexCellSize(payloads[i], false);
    // page full: this entry becomes the separator -- unless it is the last
    // one, which then opens a new leaf (no empty leaf at the end)
    if (cur.length && used + size > PS && i < payloads.length - 1) {
      flushLeaf();
      level.push({ payload: payloads[i] });     // separator, not stored in a leaf
      continue;
    }
    if (cur.length && used + size > PS) flushLeaf();
    cur.push(payloads[i]);
    used += size;
  }
  flushLeaf();

  // 2. interior levels until one page is left
  while (level.length > 1) {
    const next = [];
    let cells = [], u = 12, i = 0;
    while (i < level.length) {
      const child = level[i], sep = level[i + 1];
      // last child of the level, or the next cell would not fit: close the page
      if (!sep || (cells.length && u + 2 + 4 + indexCellSize(sep.payload, true) > PS)) {
        const pg = pager.alloc();
        writePage(pager, pg, 0x02, cells, child.pg);
        next.push({ pg });
        if (sep) next.push(sep);                  // moves up one level
        cells = []; u = 12; i += 2;
        continue;
      }
      cells.push(indexCell(pager, sep.payload, child.pg));
      u += 2 + 4 + indexCellSize(sep.payload, true) - 4;
      i += 2;
    }
    level = next;
  }
  return level[0].pg;
}

// size of an index cell without writing overflow pages (for packing)
function indexCellSize(payload, interior) {
  const U = PAGE_SIZE, P = payload.length;
  const X = Math.floor((U - 12) * 64 / 255) - 23, Mn = Math.floor((U - 12) * 32 / 255) - 23;
  let local = P;
  if (P > X) { const K = Mn + ((P - Mn) % (U - 4)); local = K <= X ? K : Mn; }
  return (interior ? 4 : 0) + varint(P).length + local + (local < P ? 4 : 0);
}
