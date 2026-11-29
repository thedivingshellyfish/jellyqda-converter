/**
 * ui/pick-sample.js – k different random elements of a list.
 *
 * Partial Fisher–Yates shuffle on a copy, so no element is shown twice.
 * Returns the whole list (in original order) if it has at most k elements.
 *
 * @param {Array} list
 * @param {number} k
 * @returns {Array}
 */
function pickSample(list, k) {
  if (list.length <= k) return list;
  const a = list.slice();
  for (let i = 0; i < k; i++) {
    const j = i + Math.floor(Math.random() * (a.length - i));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, k);
}
