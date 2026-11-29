/**
 * zip/decode-text.js – turn the bytes of a source text into a string.
 *
 * REFI-QDA requires UTF-8, but real exports sometimes contain UTF-16 (with
 * byte order mark) or legacy Windows-1252 files. Order of attempts:
 *   1. UTF-16 LE/BE if a BOM says so,
 *   2. strict UTF-8,
 *   3. Windows-1252 as fallback – this adds a warning to `notes`, because
 *      umlauts may be wrong.
 *
 * @param {Uint8Array} bytes
 * @param {string} name     document name, used in the warning
 * @param {string[]} notes  warning list, appended to on fallback
 * @returns {string}
 */
function decodeText(bytes, name, notes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (e) {
    notes.push(TX.w.enc(name));
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
