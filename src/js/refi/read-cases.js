/**
 * refi/read-cases.js – read <Cases> as they are; model/build-cases.js turns
 * them into jellyqda cases (tables cases + case_members, jellyqda >= 0.10).
 *
 * A REFI-QDA case has a name, a description, variable values and members:
 *   <SourceRef targetGUID>     a whole document
 *   <SelectionRef targetGUID>  a passage: the GUID of a <PlainTextSelection>
 *                              inside a <TextSource>, whose converted
 *                              position model/add-source.js remembers
 *
 * @param {Element} root
 * @param {Map<string, string>} varByGuid  variable GUID -> name
 * @returns {object[]} [{ name, desc, vars, docs: [source GUID], sels: [selection GUID] }]
 */
function readCases(root, varByGuid) {
  return kids(kid(root, "Cases"), "Case").map((c) => ({
    name: attr(c, "name") || "",
    desc: txt(kid(c, "Description")),
    vars: readVariableValues(c, varByGuid),
    docs: kids(c, "SourceRef").map((r) => attr(r, "targetGUID")),
    sels: kids(c, "SelectionRef").map((r) => attr(r, "targetGUID"))
  }));
}
