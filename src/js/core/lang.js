/**
 * core/lang.js – page language.
 *
 * build.py writes the same script into index.html (lang="en") and
 * de/index.html (lang="de"). Everything language-specific is derived from
 * the <html lang> attribute, so there is only one code base.
 *
 * @type {"de"|"en"}
 */
const LANG = document.documentElement.lang === "de" ? "de" : "en";
