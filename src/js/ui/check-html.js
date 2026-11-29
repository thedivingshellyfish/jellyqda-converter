/**
 * ui/check-html.js – result box of the automatic position check.
 *
 * Green (≥ 90 % of the checkable selections match their stored excerpt),
 * otherwise a warning; if the exporter stored no excerpts, a hint to check
 * the sample by hand. Nothing if there are no codings at all.
 * Numbers come from text/detect-shift.js, summed up in model/add-source.js.
 *
 * @param {object} M
 * @returns {string} HTML
 */
function checkHtml(M) {
  const ck = M.check;
  if (ck.checked) {
    const good = ck.ok >= ck.checked * 0.9;
    return '<div class="box ' + (good ? "tip" : "warn") + '"><span>' + (good ? "✅" : "⚠️") + "</span><div><b>" + TX.check + "</b>"
      + TX.checkOk(ck.ok, ck.checked) + (ck.shifted ? " " + TX.checkShift(ck.shifted) : "") + "</div></div>";
  }
  return M.codingRows.length ? '<div class="box warn"><span>🔎</span><div><b>' + TX.check + "</b>" + TX.checkNone + "</div></div>" : "";
}
