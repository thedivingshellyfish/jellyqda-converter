/**
 * i18n/tx.js – the active text dictionary.
 *
 * TX holds the texts of the current page language (see core/lang.js).
 * Every module reads user-visible strings from TX, never from literals,
 * so that EN and DE stay in sync. Texts live in texts-de.js / texts-en.js.
 */
const TX = LANG === "de" ? TEXTS_DE : TEXTS_EN;
