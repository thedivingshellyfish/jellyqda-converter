/**
 * ui/save-file.js – download the generated .jellyqda file.
 *
 * Uses the name from the input field (".jellyqda" is appended if missing),
 * triggers the download via a temporary object URL, shows "Saved ✓" on the
 * button for 2 s and puts the matching R code into step 4.
 * The file name comes from ui/out-name.js.
 */
function saveFile() {
  if (!STATE.result) return;
  const n = outName();
  const url = URL.createObjectURL(new Blob([STATE.result.bytes], { type: "application/vnd.sqlite3" }));
  const a = document.createElement("a");
  a.href = url; a.download = n;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  const b = $("save");
  b.textContent = TX.saved;
  setTimeout(() => { b.innerHTML = STATE.saveLabel; }, 2000);
  $("rcode").textContent = rSnippet(n);
}
