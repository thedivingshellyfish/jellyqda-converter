/**
 * text/detect-shift.js – find out how the exporter counted positions.
 *
 * REFI-QDA says: code points, 0-based, end exclusive. Not every exporter
 * follows that exactly. MAXQDA stores the marked text of each selection
 * (attribute `name`), so we try a few typical off-by-one variants on up to
 * 400 selections.
 *
 * Candidates [ds, de] (offsets added to start / end):
 *   [0, 0]   as specified          [0, 1]   end inclusive
 *   [-1, 0]  1-based, end incl.    [-1, -1] 1-based, end exclusive
 *   [1, 1]   shifted by one to the left
 *
 * Two passes:
 *   1. start offset – tolerant score (text/score-shift.js). A candidate
 *      only wins if it beats the best so far by 50 % and matches at least
 *      30 % of the tests, otherwise the specified counting is kept.
 *   2. end offset – the tolerant score accepts ±1 character at the end, so
 *      among the candidates with the chosen start offset the one with the
 *      most *exact* matches (text/count-exact-matches.js) is taken, again
 *      only if it is clearly better (same 50 % / 30 % rule).
 *
 * @param {string[]} cps   source text as code points
 * @param {object[]} sels  selections from refi/read-text-source.js
 * @returns {{ds: number, de: number, checked: number, ok: number}}
 *   chosen offsets, number of tested and of (tolerantly) matching selections
 */
function detectShift(cps, sels) {
  const tests = sels.filter((s) => s.name && squash(s.name).length >= 4).slice(0, 400);
  if (!tests.length) return { ds: 0, de: 0, checked: 0, ok: 0 };
  const H = [[0, 0], [0, 1], [-1, 0], [-1, -1], [1, 1]];
  const clearlyBetter = (v, than) => v > than * 1.5 && v > tests.length * 0.3;

  // 1. start offset
  let best = H[0], bs = scoreShift(cps, tests, 0, 0);
  for (const h of H.slice(1)) {
    const v = scoreShift(cps, tests, h[0], h[1]);
    if (clearlyBetter(v, bs)) { best = h; bs = v; }
  }

  // 2. end offset, same start offset
  let be = countExactMatches(cps, tests, best[0], best[1]);
  for (const h of H) {
    if (h[0] !== best[0] || h === best) continue;
    const v = countExactMatches(cps, tests, h[0], h[1]);
    if (clearlyBetter(v, be)) { best = h; be = v; }
  }

  return { ds: best[0], de: best[1], checked: tests.length, ok: scoreShift(cps, tests, best[0], best[1]) };
}
