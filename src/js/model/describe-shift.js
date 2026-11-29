/**
 * model/describe-shift.js – human-readable name of a detected position shift.
 *
 * Inserted into TX.checkShift ("positions were counted … and have been
 * adjusted"). See text/detect-shift.js for the candidates.
 *
 * @param {{ds: number, de: number}} shift
 * @returns {string|null} null if the positions were as specified
 */
function describeShift(shift) {
  if (!shift.ds && !shift.de) return null;
  return (shift.ds === -1 ? (LANG === "de" ? "ab 1" : "from 1") : "")
    + (shift.de === 1 ? (LANG === "de" ? " mit eingeschlossenem Ende" : " with inclusive end") : "");
}
