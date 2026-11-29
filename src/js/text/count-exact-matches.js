/**
 * text/count-exact-matches.js – how many selections match their excerpt
 * exactly (after squash()) with a given offset.
 *
 * scoreShift() tolerates ±2 characters, so it can't tell "end exclusive"
 * from "end inclusive". This strict count is used by detectShift() to
 * decide the end offset once the start offset is known.
 *
 * @param {string[]} cps   source text as code points
 * @param {object[]} tests selections with an excerpt (`name`)
 * @param {number} ds      offset added to every start position
 * @param {number} de      offset added to every end position
 * @returns {number}
 */
function countExactMatches(cps, tests, ds, de) {
  return tests.reduce((a, s) =>
    a + (squash(cps.slice(Math.max(0, s.s + ds), Math.max(0, s.e + de)).join("")) === squash(s.name) ? 1 : 0), 0);
}
