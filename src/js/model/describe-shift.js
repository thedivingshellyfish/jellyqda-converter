/**
 * model/describe-shift.js – human-readable name of a detected position shift.
 *
 * Inserted into TX.checkShift ("positions were counted … and have been
 * adjusted"). See text/detect-shift.js for the candidates.
 * The exporter's end was inclusive exactly when de − ds = 1.
 *
 * @param {{ds: number, de: number, lf?: boolean}} shift
 * @returns {string|null} null if the positions were as specified
 */
function describeShift(shift) {
  if (!shift.ds && !shift.de && !shift.lf) return null;
  const parts = [];
  if (shift.lf) parts.push(TX.shift.lf);
  if (shift.ds === -1) parts.push(TX.shift.from1);
  if (shift.ds === 1) parts.push(TX.shift.by1);
  if (shift.de - shift.ds === 1) parts.push(TX.shift.incl);
  return parts.join(TX.shift.and);
}
