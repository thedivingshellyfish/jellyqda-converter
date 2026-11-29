/**
 * ui/reset-view.js – "Convert another file": hide the result and scroll up.
 */
function resetView() {
  STATE.result = null;
  $("step3").hidden = true;
  $("step4").hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
