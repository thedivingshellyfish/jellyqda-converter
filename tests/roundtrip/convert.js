/**
 * tests/roundtrip/convert.js – run the built converter on every variant.
 *
 *   node convert.js <workdir> [page.html]
 *
 * Loads the generated page (default: ../../index.html) in headless Chromium
 * via Playwright and runs the same pipeline as the UI, through window.__jq:
 *   readProject -> buildModel -> sqliteBytes
 * For each <workdir>/variants/<name>.qdpx it writes
 *   <workdir>/converted/<name>.jellyqda    the generated project file
 *   <workdir>/converted/<name>.json        warnings (M.notes) and the
 *                                          position check (M.check)
 * Exits with 1 on any page error or failed conversion.
 */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");

(async () => {
  const wd = path.resolve(process.argv[2]);
  const page = path.resolve(process.argv[3] || path.join(__dirname, "..", "..", "index.html"));
  const outDir = path.join(wd, "converted");
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  // http(s) or file:// both work; crypto.subtle (sha256) needs a secure
  // context, which Chromium grants to file:// pages.
  await p.goto("file://" + page);

  let failed = false;
  for (const f of fs.readdirSync(path.join(wd, "variants")).filter((n) => n.endsWith(".qdpx")).sort()) {
    const name = f.replace(/\.qdpx$/, "");
    const b64 = fs.readFileSync(path.join(wd, "variants", f)).toString("base64");
    const r = await p.evaluate(async ([b64, fileName]) => {
      try {
        const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const file = new File([bin], fileName);
        const P = await window.__jq.readProject(file);
        const M = await window.__jq.buildModel(P, fileName);
        const bytes = window.__jq.sqliteBytes(M);
        let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return { ok: true, bytes: btoa(s), notes: M.notes, check: M.check };
      } catch (e) {
        return { ok: false, error: String(e && e.stack || e) };
      }
    }, [b64, f]);
    if (!r.ok) { console.error(`${name}: ${r.error}`); failed = true; continue; }
    fs.writeFileSync(path.join(outDir, name + ".jellyqda"), Buffer.from(r.bytes, "base64"));
    fs.writeFileSync(path.join(outDir, name + ".json"), JSON.stringify({ notes: r.notes, check: r.check }, null, 2));
    console.log(`converted/${name}.jellyqda  (check ${r.check.ok}/${r.check.checked}${r.check.shifted ? ", shift: " + r.check.shifted : ""}, ${r.notes.length} notes)`);
  }
  await browser.close();
  if (errors.length) { console.error("page errors:\n" + errors.join("\n")); failed = true; }
  process.exit(failed ? 1 : 0);
})();
