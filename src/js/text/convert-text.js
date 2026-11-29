/**
 * text/convert-text.js – normalise a document text and translate positions.
 *
 * jellyqda stores texts with LF line breaks, in Unicode NFC and without
 * trailing whitespace; coding positions are code points, 1-based, end
 * inclusive. REFI-QDA positions are code points, 0-based, end exclusive.
 *
 * Steps:
 *   1. detect the exporter's counting (text/detect-counting.js: with or
 *      without CR, text/detect-shift.js: off-by-one variants)
 *   2. CRLF / CR -> LF while recording an old -> new position map
 *   3. NFC-normalise piece by piece between all selection boundaries, so
 *      that a boundary never ends up inside a merged character
 *   4. strip trailing whitespace and clamp positions to the new length
 *
 * @param {string} raw     text as read from the export
 * @param {object[]} sels  selections ({s, e, …}) in REFI-QDA counting
 * @returns {{text: string, len: number, pos: (number[]|null)[], shift: object}}
 *   `pos[i]` is [start, end] in jellyqda counting for sels[i], or null if
 *   the selection is empty / outside the text after conversion.
 */
function convertText(raw, sels) {
  const { cps, shift } = detectCounting(raw, sels);

  // 2. line breaks; map[i] = index in `out` of input code point i
  const map = new Int32Array(cps.length + 1), out = [];
  for (let i = 0; i < cps.length; i++) {
    map[i] = out.length;
    if (cps[i] === "\r") {
      if (cps[i + 1] === "\n") continue;   // CRLF: the LF that follows is kept
      out.push("\n");                       // lone CR
    } else out.push(cps[i]);
  }
  map[cps.length] = out.length;
  const pos = sels.map((s) => [map[clamp(s.s + shift.ds, cps.length)], map[clamp(s.e + shift.de, cps.length)]]);

  // 3. NFC per piece; nmap: boundary in `out` -> position in `text`
  const bounds = Array.from(new Set([0, out.length].concat(...pos))).sort((a, b) => a - b);
  const nmap = new Map();
  let text = "", len = 0;
  for (let k = 0; k < bounds.length; k++) {
    nmap.set(bounds[k], len);
    if (k < bounds.length - 1) {
      const piece = out.slice(bounds[k], bounds[k + 1]).join("").normalize("NFC");
      text += piece;
      len += Array.from(piece).length;
    }
  }

  // 4. trailing whitespace, then 0-based/exclusive -> 1-based/inclusive
  text = text.replace(/[ \t\n]+$/, "");
  const L = Array.from(text).length;
  const res = pos.map(([a, b]) => {
    const s = Math.min(nmap.get(a), L), e = Math.min(nmap.get(b), L);
    return e > s ? [s + 1, e] : null;
  });
  return { text, len: L, pos: res, shift };
}
