/**
 * refi/load-project-document.js – open the chosen file and parse its XML.
 *
 * Accepted inputs:
 *   - .qdpx / .zip : REFI-QDA project = ZIP with project.qde + sources/…
 *   - .qdc         : REFI-QDA codebook (code tree only, plain XML)
 *   - .qde / .xml  : a bare project.qde without sources
 *
 * @param {File} file
 * @returns {Promise<{doc: Document, zip: Map|null}>}
 *   `zip` is the archive index (zip/unzip-index.js) or null for plain XML;
 *   it is needed later to read the source texts.
 */
async function loadProjectDocument(file) {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".qdc") || lower.endsWith(".qde") || lower.endsWith(".xml")) {
    return { doc: parseXml(await file.text()), zip: null };
  }

  if (lower.endsWith(".qdpx") || lower.endsWith(".zip")) {
    const zip = unzipIndex(await file.arrayBuffer());
    // Normally "project.qde" at the root; otherwise take the first *.qde.
    let qde = zip.get("project.qde");
    if (!qde) for (const [k, v] of zip) if (k.endsWith(".qde")) { qde = v; break; }
    if (!qde) throw fail(TX.w.noqde);
    return { doc: parseXml(new TextDecoder("utf-8").decode(await unzipEntry(qde))), zip };
  }

  throw fail(TX.w.wrongtype);
}
