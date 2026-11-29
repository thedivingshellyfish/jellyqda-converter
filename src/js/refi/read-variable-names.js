/**
 * refi/read-variable-names.js – map variable GUIDs to their names.
 *
 * @param {Element} root
 * @returns {Map<string, string>} GUID -> name ("?" if unnamed)
 */
function readVariableNames(root) {
  return new Map(kids(kid(root, "Variables"), "Variable").map((v) => [attr(v, "guid"), attr(v, "name") || "?"]));
}
