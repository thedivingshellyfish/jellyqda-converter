/**
 * sqlite/encode-record.js – encode one table row in SQLite record format.
 *
 * Record = header (header size + one serial type per value, all varints)
 * followed by the value bytes. Serial types used:
 *   0 = NULL, 8 = integer 0, 9 = integer 1 (needs schema format 4),
 *   1–6 = integer in 1/2/3/4/6/8 bytes, 13 + 2·len = UTF-8 text.
 * Only integers, strings and null occur in jellyqda rows; floats and blobs
 * are not supported.
 *
 * @param {(number|string|null|undefined)[]} vals  values in column order
 * @returns {Uint8Array}
 */
function encodeRecord(vals) {
  const types = [], body = [];
  for (const v of vals) {
    if (v === null || v === undefined) types.push(0);
    else if (typeof v === "number") {
      if (v === 0) types.push(8);
      else if (v === 1) types.push(9);
      else {
        // smallest [serial type, byte count] that holds v
        const sizes = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 6], [6, 8]];
        const [t, n] = sizes.find(([, n]) => v >= -(2 ** (8 * n - 1)) && v < 2 ** (8 * n - 1));
        types.push(t);
        body.push(...intBytes(v, n));
      }
    } else {
      const b = UTF8.encode(String(v));
      types.push(13 + 2 * b.length);
      for (let i = 0; i < b.length; i++) body.push(b[i]);
    }
  }
  // The header size includes its own varint, whose length depends on the size.
  const th = types.flatMap(varint);
  let hs = th.length + 1;
  while (varint(hs).length + th.length !== hs) hs = varint(hs).length + th.length;

  const out = new Uint8Array(hs + body.length);
  out.set(varint(hs));
  out.set(th, varint(hs).length);
  out.set(body, hs);
  return out;
}
