/**
 * sqlite/write-page.js – fill one b-tree page with cells.
 *
 * Layout: page header (8 bytes for leaves, 12 for interior pages, after the
 * 100-byte file header on page 1), then the cell pointer array; the cells
 * themselves are packed from the end of the page backwards.
 *
 * @param {object} pager
 * @param {number} pg        page number
 * @param {number} type      0x0d = table leaf, 0x05 = table interior
 * @param {Uint8Array[]} cells  in key order; must fit on the page
 * @param {number} [right]   interior pages only: right-most child page
 */
function writePage(pager, pg, type, cells, right) {
  const PS = PAGE_SIZE;
  const p = pager.pages[pg - 1], dv = new DataView(p.buffer), off = pg === 1 ? 100 : 0, hl = right != null ? 12 : 8;
  let pos = PS;
  cells.forEach((c, i) => { pos -= c.length; p.set(c, pos); dv.setUint16(off + hl + 2 * i, pos); });
  p[off] = type;
  dv.setUint16(off + 1, 0);                  // first freeblock: none
  dv.setUint16(off + 3, cells.length);       // number of cells
  dv.setUint16(off + 5, cells.length ? pos : PS === 65536 ? 0 : PS);  // start of cell content
  p[off + 7] = 0;                            // fragmented free bytes
  if (right != null) dv.setUint32(off + 8, right);
}
