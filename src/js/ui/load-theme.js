/**
 * ui/load-theme.js – apply the saved light/dark theme on page load.
 *
 * Order: saved choice (localStorage, see ui/state.js) > the system setting.
 * The theme is the data-theme attribute on <html>, used by the CSS.
 */
function loadTheme() {
  try {
    const t = localStorage.getItem(STORAGE_KEY);
    const th = t && JSON.parse(t).theme;
    if (th) document.documentElement.setAttribute("data-theme", th);
  } catch (e) { /* storage blocked or invalid JSON: use the default */ }
  if (!document.documentElement.getAttribute("data-theme")) {
    document.documentElement.setAttribute("data-theme", matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }
}
