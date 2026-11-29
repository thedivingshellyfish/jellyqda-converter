/**
 * refi/note-unsupported.js – warn about REFI-QDA parts jellyqda can't hold.
 *
 * Links between items, graphs/maps and the user list are not converted;
 * this only counts them so the user knows what is missing.
 *
 * @param {Element} root
 * @param {string[]} notes  warning list
 */
function noteUnsupported(root, notes) {
  const nLinks = kids(kid(root, "Links"), "Link").length;
  if (nLinks) notes.push(TX.w.links(nLinks));
  const nGraphs = kids(kid(root, "Graphs"), "Graph").length;
  if (nGraphs) notes.push(TX.w.graphs(nGraphs));
  const nUsers = kids(kid(root, "Users"), "User").length;
  if (nUsers) notes.push(TX.w.users(nUsers));
}
