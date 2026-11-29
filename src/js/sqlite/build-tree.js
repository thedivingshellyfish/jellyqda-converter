/**
 * sqlite/build-tree.js – write a complete table b-tree, bottom-up.
 *
 * 1. Pack the leaf cells into as few leaf pages as possible.
 * 2. While there is more than one page on a level, group the pages under
 *    interior pages (all children but the last as cells, the last one as
 *    right-most pointer) and go up one level.
 * The remaining page is the root. An empty table gets one empty leaf.
 *
 * @param {object} pager
 * @param {Array<[number, Array]>} rows  [rowid, values] sorted by rowid
 * @param {boolean} [rootOnPage1]  write everything into page 1 (only for
 *   sqlite_master, which must fit on one page)
 * @returns {number} root page number
 */
function buildTree(pager, rows, rootOnPage1) {
  const PS = PAGE_SIZE;
  const cells = rows.map((r) => ({ key: r[0], c: leafCell(pager, r[0], encodeRecord(r[1])) }));

  if (rootOnPage1) {
    const used = 100 + 8 + cells.reduce((a, x) => a + 2 + x.c.length, 0);
    if (used > PS) throw new Error("schema too large for page 1");
    writePage(pager, 1, 0x0d, cells.map((x) => x.c));
    return 1;
  }

  // 1. leaves; `level` collects {pg, key: largest rowid on the page}
  let level = [], cur = [], used = 8;
  const flushLeaf = () => {
    const pg = pager.alloc();
    writePage(pager, pg, 0x0d, cur.map((x) => x.c));
    level.push({ pg, key: cur.length ? cur[cur.length - 1].key : 0 });
    cur = []; used = 8;
  };
  for (const x of cells) {
    if (used + 2 + x.c.length > PS && cur.length) flushLeaf();
    cur.push(x);
    used += 2 + x.c.length;
  }
  flushLeaf();

  // 2. interior levels
  while (level.length > 1) {
    const next = [];
    let grp = [], u = 12;
    const flush = () => {
      const last = grp[grp.length - 1], pg = pager.alloc();
      const ic = grp.slice(0, -1).map((g) => interiorCell(g.pg, g.key));
      writePage(pager, pg, 0x05, ic, last.pg);
      next.push({ pg, key: last.key });
      grp = []; u = 12;
    };
    for (const e of level) {
      // adding `e` turns the current last child into a cell – does it fit?
      if (grp.length && u + 2 + 4 + varint(grp[grp.length - 1].key).length > PS) flush();
      if (grp.length) u += 2 + 4 + varint(grp[grp.length - 1].key).length;
      grp.push(e);
    }
    flush();
    level = next;
  }
  return level[0].pg;
}
