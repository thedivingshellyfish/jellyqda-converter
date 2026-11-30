/**
 * tests/donated/check.js – run the converter on every donated test file.
 *
 *   python3 build.py && node tests/donated/check.js [page.html]
 *
 * Donated files are real REFI-QDA exports (MAXQDA, ATLAS.ti, NVivo, …) of the
 * fictional test kit (testkit/), published under CC0 – see README.md here.
 * For every tests/donated/<name>.qdpx with its <name>.json, the built page
 * (default: ../../index.html) converts the file in headless Chromium via
 * window.__jq and checks:
 *   - the conversion runs without error and without page errors
 *   - the position check: every checkable coding matches its stored excerpt
 *   - the counts in "expect" of the JSON file (documents exactly, the rest as
 *     minimum: codes, codings, memos, variables, cases)
 * The converter's notes ("what was not carried over") are printed, not failed:
 * they are expected for features jellyqda does not have.
 * Exits with 1 if any file fails. With no donated files yet it passes.
 */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");

(async () => {
  const dir = __dirname;
  const page = path.resolve(process.argv[2] || path.join(dir, "..", "..", "index.html"));
  const files = fs.readdirSync(dir).filter((n) => n.endsWith(".qdpx")).sort();
  if (!files.length) { console.log("No donated files yet – nothing to check."); return; }

  const browser = await chromium.launch();
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("file://" + page);

  let failed = 0;
  for (const f of files) {
    const name = f.replace(/\.qdpx$/, "");
    const metaFile = path.join(dir, name + ".json");
    const fails = [];
    if (!fs.existsSync(metaFile)) fails.push("missing " + name + ".json (software, version, licence …)");
    const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, "utf8")) : {};
    if (meta.license && meta.license !== "CC0-1.0") fails.push("licence must be CC0-1.0, is " + meta.license);

    const b64 = fs.readFileSync(path.join(dir, f)).toString("base64");
    const r = await p.evaluate(async ([b64, fileName]) => {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const P = await window.__jq.readProject(new File([bin], fileName));
        const M = await window.__jq.buildModel(P, fileName);
        window.__jq.sqliteBytes(M);   // writing the file must work, too
        return { ok: true, n: { documents: M.srcRows.length, codes: M.codeRows.length, codings: M.codingRows.length,
          memos: M.memoRows.length, variables: M.nVars, cases: (M.caseRows || []).length }, check: M.check, notes: M.notes };
      } catch (e) { return { ok: false, error: String(e && e.stack || e) }; }
    }, [b64, f]);

    if (!r.ok) fails.push("conversion failed: " + r.error);
    else {
      const c = r.check;
      if (c.checked && c.ok < c.checked) fails.push(`position check: only ${c.ok} of ${c.checked} codings match their excerpt`);
      for (const [k, want] of Object.entries(meta.expect || {})) {
        const have = r.n[k];
        if (have === undefined) fails.push("unknown key in expect: " + k);
        else if (k === "documents" ? have !== want : have < want) fails.push(`${k}: ${have} (expected ${k === "documents" ? "" : "at least "}${want})`);
      }
    }
    const label = [meta.software, meta.version].filter(Boolean).join(" ") || "?";
    console.log(`${fails.length ? "FAIL" : "ok  "}  ${f}  (${label})`);
    if (r.ok) {
      console.log("      " + Object.entries(r.n).map(([k, v]) => k + " " + v).join(", ") +
        `, position check ${r.check.ok}/${r.check.checked}${r.check.shifted ? " (shift: " + r.check.shifted + ")" : ""}`);
      for (const n of r.notes) console.log("      note: " + n);
    }
    for (const x of fails) console.log("      ✗ " + x);
    if (fails.length) failed++;
  }
  await browser.close();
  if (errors.length) { console.error("page errors:\n" + errors.join("\n")); failed++; }
  console.log(failed ? `${failed} problem(s).` : `All ${files.length} donated file(s) converted fine.`);
  process.exit(failed ? 1 : 0);
})();
