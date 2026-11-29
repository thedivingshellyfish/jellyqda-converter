/**
 * ui/handle-file.js – run the whole conversion for a chosen/dropped file.
 *
 *   readProject (refi/) -> buildModel (model/) -> sqliteBytes (sqlite/)
 *
 * Shows the spinner meanwhile. Errors created with fail() are shown as is,
 * all others with an "Unexpected error" prefix (details in the console).
 *
 * @param {File} file
 */
async function handleFile(file) {
  $("err").hidden = true; $("busy").hidden = false; $("step3").hidden = true; $("step4").hidden = true;
  try {
    const P = await readProject(file);
    const M = await buildModel(P, file.name);
    const bytes = sqliteBytes(M);
    STATE.result = { M, bytes, file: file.name };
    render();
  } catch (e) {
    console.error(e);
    $("err").textContent = e.user ? e.message : (LANG === "de" ? "Unerwarteter Fehler: " : "Unexpected error: ") + e.message;
    $("err").hidden = false;
  } finally {
    $("busy").hidden = true;
  }
}
