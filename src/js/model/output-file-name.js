/**
 * model/output-file-name.js – default name of the .jellyqda file.
 *
 * Project name with characters that are invalid in file names (Windows)
 * replaced by "-".
 *
 * @param {string} projName
 * @returns {string} e.g. "My project.jellyqda"
 */
function outputFileName(projName) {
  return (projName || "projekt").replace(/[\\/:*?"<>|]+/g, "-").trim() + ".jellyqda";
}
