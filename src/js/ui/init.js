/**
 * ui/init.js – set up the page once the script runs.
 *
 * The script is at the end of <body>, so all elements already exist.
 */
function init() {
  loadTheme();
  applyTexts();
  const ol = $("langlink");
  ol.href = TX.other.href; ol.textContent = TX.other.label; ol.title = TX.other.title;
  $("themebtn").setAttribute("aria-label", TX.theme);
  $("themebtn").onclick = toggleTheme;
  STATE.saveLabel = $("save").innerHTML;
  bindFileInput();
  $("save").onclick = saveFile;
  $("reset").onclick = resetView;
  $("rcode").textContent = rSnippet(TX.defaultName + ".jellyqda");
}
