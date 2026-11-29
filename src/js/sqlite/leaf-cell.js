/**
 * sqlite/leaf-cell.js – build a table-leaf cell, spilling to overflow pages.
 *
 * Cell = varint(payload size) + varint(rowid) + payload start
 *        [+ 4-byte number of the first overflow page].
 * If the payload is larger than X = U − 35, only `local` bytes stay in the
 * cell (formula from https://sqlite.org/fileformat2.html#b_tree_pages);
 * the rest goes into a chain of overflow pages, each starting with the
 * 4-byte number of the next page (0 = last).
 *
 * @param {object} pager    from sqlite/create-pager.js (pages are added)
 * @param {number} rowid
 * @param {Uint8Array} payload  record from sqlite/encode-record.js
 * @returns {Uint8Array} the cell
 */
function leafCell(pager, rowid, payload) {
  const U = PAGE_SIZE, P = payload.length, X = U - 35, Mn = Math.floor((U - 12) * 32 / 255) - 23;
  let local = P;
  if (P > X) { const K = Mn + ((P - Mn) % (U - 4)); local = K <= X ? K : Mn; }

  const head = varint(P).concat(varint(rowid));
  const cell = new Uint8Array(head.length + local + (local < P ? 4 : 0));
  cell.set(head);
  cell.set(payload.subarray(0, local), head.length);

  if (local < P) {
    let rest = payload.subarray(local), prev = null, first = 0;
    while (rest.length) {
      const pg = pager.alloc(), chunk = rest.subarray(0, U - 4);
      pager.pages[pg - 1].set(chunk, 4);
      if (prev) new DataView(pager.pages[prev - 1].buffer).setUint32(0, pg); else first = pg;
      prev = pg;
      rest = rest.subarray(U - 4);
    }
    new DataView(cell.buffer).setUint32(head.length + local, first);
  }
  return cell;
}
