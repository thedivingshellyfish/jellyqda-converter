/**
 * ui/apply-texts.js – fill all elements marked with data-t="key".
 *
 * The key is looked up in TX ("a.b" = TX.a.b). Strings are set as
 * innerHTML (texts may contain markup), arrays become <li> items.
 */
function applyTexts() {
  document.querySelectorAll("[data-t]").forEach((el) => {
    const v = el.dataset.t.split(".").reduce((o, k) => o[k], TX);
    el.innerHTML = Array.isArray(v) ? v.map((x) => "<li>" + x + "</li>").join("") : v;
  });
}
