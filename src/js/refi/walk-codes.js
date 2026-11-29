/**
 * refi/walk-codes.js – flatten the nested <Code> tree (depth first).
 *
 * Parents always come before their children in `codes`, which
 * model/build-code-rows.js relies on to resolve parent ids.
 *
 * @param {Element|null} el     <Codes> or a <Code> whose children are read
 * @param {object|null} parent  code object of `el` (null at top level)
 * @param {object[]} codes      output list, appended to
 * @param {Map<string, object>} codeByGuid  output index, filled
 *
 * Each code object: { guid, name, color, desc, parent, notes[] }.
 */
function walkCodes(el, parent, codes, codeByGuid) {
  kids(el, "Code").forEach((c) => {
    const o = {
      guid: attr(c, "guid"),
      name: attr(c, "name") || TX.noname,
      color: attr(c, "color"),
      desc: txt(kid(c, "Description")),
      parent,
      notes: noteRefs(c)
    };
    codes.push(o);
    if (o.guid) codeByGuid.set(o.guid, o);
    walkCodes(c, o, codes, codeByGuid);
  });
}
