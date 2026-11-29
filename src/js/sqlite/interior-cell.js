/**
 * sqlite/interior-cell.js – build a table-interior cell.
 *
 * Cell = 4-byte child page number + varint(key); the key is the largest
 * rowid in that child's subtree.
 *
 * @param {number} childPage
 * @param {number} key
 * @returns {Uint8Array}
 */
function interiorCell(childPage, key) {
  const k = varint(key), c = new Uint8Array(4 + k.length);
  new DataView(c.buffer).setUint32(0, childPage);
  c.set(k, 4);
  return c;
}
