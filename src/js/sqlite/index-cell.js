/**
 * sqlite/index-cell.js – build an index b-tree cell, spilling to overflow pages.
 *
 * Leaf cell     = varint(payload size) + payload start [+ 4-byte overflow page]
 * Interior cell = 4-byte left child page + the same.
 * The payload is the index record (the indexed columns + the table rowid).
 * Index pages keep less payload locally than table leaves: at most
 * X = (U−12)·64/255 − 23 bytes (https://sqlite.org/fileformat2.html#b_tree_pages);
 * the rest goes into a chain of overflow pages like in sqlite/leaf-cell.js.
 *
 * @param {object} pager
 * @param {Uint8Array} payload  record from sqlite/encode-record.js
 * @param {number|null} leftChild  page number for interior cells, null for leaves
 * @returns {Uint8Array} the cell
 */
function indexCell(pager, payload, leftChild) {
  const U = PAGE_SIZE, P = payload.length;
  const X = Math.floor((U - 12) * 64 / 255) - 23, Mn = Math.floor((U - 12) * 32 / 255) - 23;
  let local = P;
  if (P > X) { const K = Mn + ((P - Mn) % (U - 4)); local = K <= X ? K : Mn; }

  const pre = leftChild != null ? 4 : 0, head = varint(P);
  const cell = new Uint8Array(pre + head.length + local + (local < P ? 4 : 0));
  if (pre) new DataView(cell.buffer).setUint32(0, leftChild);
  cell.set(head, pre);
  cell.set(payload.subarray(0, local), pre + head.length);

  if (local < P) {
    let rest = payload.subarray(local), prev = null, first = 0;
    while (rest.length) {
      const pg = pager.alloc(), chunk = rest.subarray(0, U - 4);
      pager.pages[pg - 1].set(chunk, 4);
      if (prev) new DataView(pager.pages[prev - 1].buffer).setUint32(0, pg); else first = pg;
      prev = pg;
      rest = rest.subarray(U - 4);
    }
    new DataView(cell.buffer).setUint32(pre + head.length + local, first);
  }
  return cell;
}
