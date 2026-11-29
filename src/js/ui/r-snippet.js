/**
 * ui/r-snippet.js – the R code shown in step 4 to open the file.
 *
 * @param {string} fileName  .jellyqda file name
 * @returns {string}
 */
function rSnippet(fileName) {
  return 'library(jellyqda)\nqda_open("' + fileName + '")\nqda_app()';
}
