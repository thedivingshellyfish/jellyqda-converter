/**
 * zip/unzip-entry.js – decompress one ZIP entry.
 *
 * Uses the browser's built-in DecompressionStream("deflate-raw"), so no
 * inflate implementation is shipped.
 *
 * @param {{method: number, data: Uint8Array}} e  entry from unzipIndex()
 * @returns {Promise<Uint8Array>} the uncompressed bytes
 * @throws user error for unknown methods or very old browsers.
 */
async function unzipEntry(e) {
  if (e.method === 0) return e.data;          // stored (no compression)
  if (e.method !== 8) throw fail(TX.w.method); // only deflate is supported
  if (typeof DecompressionStream === "undefined") throw fail(TX.w.nodecomp);
  const s = new Blob([e.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
