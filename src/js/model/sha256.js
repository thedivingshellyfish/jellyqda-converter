/**
 * model/sha256.js – SHA-256 of a text (UTF-8) as hex string.
 *
 * jellyqda stores the hash of every imported text so that later changes
 * can be detected. crypto.subtle only exists in secure contexts (https,
 * localhost); a page opened from file:// in some browsers gets null.
 *
 * @param {string} text
 * @returns {Promise<string|null>}
 */
async function sha256(text) {
  try {
    const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch (e) {
    return null;
  }
}
