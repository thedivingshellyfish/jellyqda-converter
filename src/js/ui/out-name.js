/**
 * ui/out-name.js – the file name from the input field, as it will be saved.
 *
 * ".jellyqda" is appended if missing; an empty field falls back to the
 * suggested name of the conversion. Used by saving (ui/save-file.js) and
 * by the R code in step 4, which follows the field while typing, so the
 * snippet always opens the file that will actually be downloaded.
 *
 * @returns {string}
 */
function outName() {
  let n = $("fname").value.trim() || (STATE.result ? STATE.result.M.outName : TX.defaultName);
  if (!/\.jellyqda$/i.test(n)) n += ".jellyqda";
  return n;
}
