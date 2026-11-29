/**
 * text/detect-shift.js – find out how the exporter counted positions.
 *
 * REFI-QDA says: code points, 0-based, end exclusive. Not every exporter
 * follows that exactly. MAXQDA stores the marked text of each selection
 * (attribute `name`), so we try a few typical off-by-one variants on up to
 * 400 selections and keep the one that matches clearly better.
 *
 * Candidates [ds, de] (offsets for start / end):
 *   [0, 0]   as specified          [0, 1]   end inclusive
 *   [-1, 0]  1-based, end incl.    [-1, -1] 1-based, end exclusive
 *   [1, 1]   shifted by one to the left
 * A candidate only wins if it beats the best so far by 50 % and matches at
 * least 30 % of the tests – otherwise the specified counting is kept.
 *
 * @param {string[]} cps   source text as code points
 * @param {object[]} sels  selections from refi/read-text-source.js
 * @returns {{ds: number, de: number, checked: number, ok: number}}
 *   chosen offsets, number of tested and of matching selections
 */
function detectShift(cps, sels) {
  const tests = sels.filter((s) => s.name && squash(s.name).length >= 4).slice(0, 400);
  if (!tests.length) return { ds: 0, de: 0, checked: 0, ok: 0 };
  const H = [[0, 0], [0, 1], [-1, 0], [-1, -1], [1, 1]];
  let best = H[0], bs = scoreShift(cps, tests, 0, 0);
  for (const h of H.slice(1)) {
    const v = scoreShift(cps, tests, h[0], h[1]);
    if (v > bs * 1.5 && v > tests.length * 0.3) { best = h; bs = v; }
  }
  return { ds: best[0], de: best[1], checked: tests.length, ok: bs };
}
