/**
 * ui/notes-html.js – "What was not carried over": all warnings, deduplicated.
 *
 * @param {object} M
 * @returns {string} HTML
 */
function notesHtml(M) {
  return "<h4>" + TX.warnT + "</h4>" + (M.notes.length
    ? '<ul class="warns">' + Array.from(new Set(M.notes)).map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>"
    : '<p class="small">' + TX.noWarn + "</p>");
}
