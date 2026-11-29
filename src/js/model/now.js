/**
 * model/now.js – current time as ISO 8601 in UTC without milliseconds.
 *
 * Same format jellyqda (R) writes, e.g. "2025-05-05T12:00:00Z".
 *
 * @returns {string}
 */
function now() {
  return new Date().toISOString().replace(/\.\d+Z$/, "Z");
}
