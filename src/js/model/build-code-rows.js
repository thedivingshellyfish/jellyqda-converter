/**
 * model/build-code-rows.js – rows for the jellyqda table `codes`.
 *
 * Adjusts code names to jellyqda's rules (each change adds a note):
 *   - "/" is replaced by " – ", because jellyqda shows paths as "A / B"
 *   - a top-level code "Memo" without children is renamed, because
 *     jellyqda reserves that name
 *   - duplicate names below the same parent get " (2)", " (3)", …
 * Colour: own colour, else the parent's, else the next PALETTE colour.
 * Ids are 1, 2, 3, … in tree order, so codeRows[id - 1] is the row of id.
 *
 * @param {object} B  model builder state (see model/build-model.js);
 *                    uses B.P.codes, appends to B.notes, sets B.codeRows
 *                    and B.codeId (code object -> row id)
 */
function buildCodeRows(B) {
  const P = B.P, codeRows = [], codeId = new Map(), seen = new Set();
  let pal = 0;
  P.codes.forEach((c) => {
    let label = c.name.replace(/\s+/g, " ").trim() || TX.noname;
    if (label.includes("/")) {
      const l2 = label.replace(/\s*\/\s*/g, " – ");
      B.notes.push(TX.w.slash(label));
      label = l2;
    }
    const pid = c.parent ? codeId.get(c.parent) : null;
    if (!pid && label === "Memo" && !P.codes.some((x) => x.parent === c)) {
      label = "Memo (MAXQDA)";
      B.notes.push(TX.w.memo);
    }

    // unique per parent: key = parent id + NUL + label
    let l = label, k = 2;
    while (seen.has((pid || 0) + "\u0000" + l)) l = label + " (" + k++ + ")";
    if (l !== label) B.notes.push(TX.w.dup(label, l));
    seen.add((pid || 0) + "\u0000" + l);

    const parentRow = pid ? codeRows[pid - 1] : null;
    const color = normColor(c.color) || (parentRow ? parentRow.color : PALETTE[pal++ % PALETTE.length]);
    const id = codeRows.length + 1;
    codeRows.push({ id, label: l, parent_id: pid, color, description: stripMemoCopies(B, c.desc, c.notes) || "", src: c });   // memos come as code memos
    codeId.set(c, id);
  });
  B.codeRows = codeRows;
  B.codeId = codeId;
}
