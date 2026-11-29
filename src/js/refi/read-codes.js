/**
 * refi/read-codes.js – read the code tree of a project or codebook.
 *
 * The root element is either <Project> (codes under <CodeBook><Codes>) or,
 * for a .qdc file, <CodeBook> itself.
 *
 * @param {Element} root  document element
 * @returns {{codes: object[], codeByGuid: Map<string, object>}}
 *   see refi/walk-codes.js for the shape of a code object.
 */
function readCodes(root) {
  const codes = [], codeByGuid = new Map();
  const cb = root.localName === "CodeBook" ? root : kid(root, "CodeBook");
  walkCodes(kid(cb, "Codes"), null, codes, codeByGuid);
  return { codes, codeByGuid };
}
