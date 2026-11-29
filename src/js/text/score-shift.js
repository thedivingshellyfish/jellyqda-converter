/**
 * text/score-shift.js – how many selections match with a given offset.
 *
 * A selection counts as a match if the text at [s+ds, e+de) starts like the
 * stored excerpt (first 3–60 characters) and has nearly the same length
 * (± 2 characters or 2 %).
 *
 * @param {string[]} cps   source text as an array of code points
 * @param {object[]} tests selections with an excerpt (`name`)
 * @param {number} ds      offset added to every start position
 * @param {number} de      offset added to every end position
 * @returns {number} number of matching selections
 */
function scoreShift(cps, tests, ds, de) {
  return tests.reduce((a, s) => {
    const got = squash(cps.slice(Math.max(0, s.s + ds), Math.max(0, s.e + de)).join(""));
    const want = squash(s.name);
    const n = Math.min(got.length, want.length, 60);
    const ok = n >= 3 && got.slice(0, n) === want.slice(0, n)
      && Math.abs(got.length - want.length) <= Math.max(2, want.length * 0.02);
    return a + (ok ? 1 : 0);
  }, 0);
}
