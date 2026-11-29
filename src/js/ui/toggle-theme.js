/**
 * ui/toggle-theme.js – switch light <-> dark and remember the choice.
 *
 * Only the `theme` field of the shared storage object is changed, other
 * fields (written by the jellyqda assistant) are kept.
 * The jellyfish button dives / surfaces by CSS; here only its label follows.
 */
function toggleTheme() {
  const th = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", th);
  themeLabel();
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    s.theme = th;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch (e) { /* storage blocked: the choice just isn't remembered */ }
}
