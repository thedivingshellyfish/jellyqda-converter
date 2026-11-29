/**
 * main.js – entry point; must be the last file in build.py's JS_FILES.
 *
 * window.__jq exposes the three pipeline steps for tests in the browser
 * console, e.g.:
 *   const P = await __jq.readProject(file);
 *   const M = await __jq.buildModel(P, file.name);
 *   const bytes = __jq.sqliteBytes(M);
 */
init();
window.__jq = { readProject, buildModel, sqliteBytes };
