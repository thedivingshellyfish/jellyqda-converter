/**
 * refi/read-internal-file.js – read a text file referenced from project.qde.
 *
 * REFI-QDA references files as "internal://<file>" (stored in the archive
 * under sources/) or, less often, as relative/absolute paths. Lookup order:
 *   1. the exact path (sources/<file>),
 *   2. the path without the "sources/" prefix,
 *   3. any archive entry with the same file name (last resort for exporters
 *      that use other folder names).
 *
 * @param {Map|null} zip      archive index, null for plain XML input
 * @param {string|null} path  value of a plainTextPath attribute
 * @param {string} name       document name (for encoding warnings)
 * @param {string[]} notes    warning list
 * @returns {Promise<string|null>} decoded text, or null if not found
 */
async function readInternalFile(zip, path, name, notes) {
  if (!path || !zip) return null;
  const m = /^internal:\/\/(.+)$/i.exec(path);
  const rel = (m ? "sources/" + m[1] : path.replace(/^[a-z]+:\/\//i, "")).toLowerCase();
  const e = zip.get(rel)
    || zip.get(rel.replace(/^sources\//, ""))
    || [...zip.entries()].find(([k]) => k.endsWith("/" + rel.split("/").pop()))?.[1];
  return e ? decodeText(await unzipEntry(e), name, notes) : null;
}
