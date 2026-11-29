/**
 * zip/unzip-index.js – read the table of contents of a ZIP archive (.qdpx).
 *
 * Minimal ZIP reader without libraries: finds the "end of central directory"
 * record, walks the central directory and records where the (still
 * compressed) data of each file is. Nothing is decompressed here – that
 * happens lazily in zip/unzip-entry.js.
 *
 * Not supported: ZIP64 (archives > 4 GB / > 65535 entries), encryption,
 * multi-disk archives.
 *
 * @param {ArrayBuffer} buf  the whole archive
 * @returns {Map<string, {name: string, method: number, data: Uint8Array}>}
 *   Keys are lower-cased paths without a leading "./" (lookups are
 *   case-insensitive); `name` keeps the original spelling, `method` is the
 *   ZIP compression method (0 = stored, 8 = deflate), `data` the raw bytes.
 * @throws user error (core/fail.js) if the file is not a readable ZIP.
 */
function unzipIndex(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);

  // The EOCD record (signature 0x06054b50) sits at the very end, followed by
  // an optional comment of up to 65535 bytes – so search backwards.
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw fail(TX.w.notzip);

  const n = dv.getUint16(eocd + 10, true);   // number of entries
  let off = dv.getUint32(eocd + 16, true);   // offset of the central directory
  if (off === 0xffffffff || n === 0xffff) throw fail(TX.w.zip64);

  const dec = new TextDecoder("utf-8"), files = new Map();
  for (let k = 0; k < n; k++) {
    // Central directory file header (signature 0x02014b50)
    if (dv.getUint32(off, true) !== 0x02014b50) throw fail(TX.w.notzip);
    const method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
    const nlen = dv.getUint16(off + 28, true), elen = dv.getUint16(off + 30, true);
    const clen = dv.getUint16(off + 32, true), lho = dv.getUint32(off + 42, true);
    const name = dec.decode(u8.subarray(off + 46, off + 46 + nlen)).replace(/\\/g, "/");
    off += 46 + nlen + elen + clen;
    if (name.endsWith("/")) continue;         // directory entry

    // The data starts after the *local* header, whose name/extra lengths
    // may differ from the central directory – so read them from there.
    const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
    files.set(name.toLowerCase().replace(/^\.\//, ""), { name, method, data: u8.subarray(start, start + csize) });
  }
  return files;
}
