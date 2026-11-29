/**
 * ui/theme-label.js – tooltip and screen-reader label of the theme button.
 *
 * The button is the diving jellyfish: its label says what a click will do
 * ("Dive: dark theme" in light mode, "Surface: light theme" in dark mode).
 * Called on page load (ui/init.js) and after every switch
 * (ui/toggle-theme.js).
 */
function themeLabel() {
  const dark = document.documentElement.getAttribute("data-theme") !== "light";
  const b = $("themebtn"), t = dark ? TX.themeSurface : TX.themeDive;
  b.title = t;
  b.setAttribute("aria-label", t);
  b.setAttribute("aria-pressed", String(dark));
  // browser bar: page colour with a hint of the logo's pink
  document.querySelector('meta[name="theme-color"]').setAttribute("content", dark ? "#23142a" : "#f5e7f1");
}
