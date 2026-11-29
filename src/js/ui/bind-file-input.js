/**
 * ui/bind-file-input.js – wire the drop zone and the file picker.
 *
 * #drop is a <label> around the hidden <input type="file" id="file">, so a
 * click opens the picker; drag & drop is handled here. The input is reset
 * after each choice so that the same file can be chosen again.
 */
function bindFileInput() {
  const dz = $("drop"), fi = $("file");
  dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("over"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("over"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("over");
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  });
  fi.addEventListener("change", () => { if (fi.files[0]) handleFile(fi.files[0]); fi.value = ""; });
}
