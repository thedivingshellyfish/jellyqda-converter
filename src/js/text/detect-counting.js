/**
 * text/detect-counting.js – were line breaks counted with or without CR?
 *
 * REFI-QDA counts every character of the text file, so a CRLF line break
 * is two characters. Some exporters write CRLF files but count positions on
 * the LF text (one character per line break) – e.g. QualCoder's export
 * option "add line endings for MAXQDA". Every position after the first line
 * break is then off by the number of preceding CRs.
 *
 * If the text contains CR and the selections carry their marked text, both
 * readings are tried with text/detect-shift.js (each with its best
 * off-by-one variant). The LF reading is used if it matches more
 * selections and at least 30 % of them. A plain "more" (not 50 % more) is
 * needed here: with CR counting, a short text whose codings mostly sit in
 * its second line also matches well with the variant "shifted by one".
 *
 * @param {string} raw     text as read from the export
 * @param {object[]} sels  selections ({s, e, name, …})
 * @returns {{cps: string[], shift: object}} code points to which the
 *   positions refer, and the shift found on them; `shift.lf` is true when
 *   the positions were counted without CR (cps is then the LF text)
 */
function detectCounting(raw, sels) {
  const cps = Array.from(raw);
  const shift = detectShift(cps, sels);
  if (!shift.checked || raw.indexOf("\r") < 0) return { cps, shift };

  const lfCps = Array.from(raw.replace(/\r\n?/g, "\n"));
  const lfShift = detectShift(lfCps, sels);
  if (lfShift.ok > shift.ok && lfShift.ok > shift.checked * 0.3) {
    lfShift.lf = true;
    return { cps: lfCps, shift: lfShift };
  }
  return { cps, shift };
}
