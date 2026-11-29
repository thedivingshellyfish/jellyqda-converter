/**
 * ui/sample-html.js – random sample of codings with their marked text.
 *
 * Lets the user check by eye that positions were carried over correctly.
 * Shows all codings if there are at most 5, otherwise 5 random ones.
 * Excerpts are cut to 280 characters.
 *
 * @param {object} M  model
 * @returns {string} HTML ("" if there are no codings)
 */
function sampleHtml(M) {
  const C = M.codingRows;
  if (!C.length) return "";
  const pick = C.length <= 5 ? C : Array.from({ length: 5 }, () => C[Math.floor(Math.random() * C.length)]);
  return pick.map((c) => {
    const s = M.srcRows[c.source_id - 1], t = cpSlice(s.frozen_text, c.start, c.end);
    return '<div class="smp"><div class="sh"><span class="dot" style="background:' + M.codeRows[c.code_id - 1].color + '"></span><b>' + esc(codePath(M.codeRows, c.code_id)) + "</b><small>"
      + esc(s.name) + " · " + c.start + "–" + c.end + "</small></div><q>" + esc(t.length > 280 ? t.slice(0, 277) + " …" : t) + "</q></div>";
  }).join("");
}
