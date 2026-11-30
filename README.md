# jellyqda Converter

Convert projects from QDA software (REFI-QDA, `.qdpx`) into a [jellyqda](https://github.com/thedivingshellyfish/jellyqda) project file – entirely in your browser, no upload.

- **English:** https://thedivingshellyfish.github.io/jellyqda-converter/
- **Deutsch:** https://thedivingshellyfish.github.io/jellyqda-converter/de/

Each page is a single, self-contained HTML file without external libraries. Your project data never leaves your computer. *QDA-Projekte → jellyqda, komplett im Browser, ohne Upload.*

## What is tested

| Source | Status |
|---|---|
| jellyqda (`qda_export_qdpx()`) | tested automatically on every change (`tests/roundtrip/`), incl. simulated variants: CRLF, byte order marks, UTF-16, Windows-1252, positions counted from 1 with inclusive end |
| QualCoder (4.x) | tested automatically: real REFI-QDA import/export of QualCoder, both directions; its known export limits are reported by the converter |
| MAXQDA, ATLAS.ti, NVivo, others | **not yet tested with real files.** They use the same standard and should work – please check the result (sample, warnings). **You can help:** [donate a test file](#donate-a-test-file) 🎁 |

## Donate a test file

*🇩🇪 Du nutzt MAXQDA, ATLAS.ti oder NVivo? Hilf beim Testen – mit einem fiktiven Test-Kit, in etwa 15 Minuten: [Converter-Seite → „Hilf beim Testen“](https://thedivingshellyfish.github.io/jellyqda-converter/de/#donate).*

We can't test MAXQDA, ATLAS.ti and NVivo ourselves – but you can, in about 15 minutes:

1. Download the test kit: [English](testkit/jellyqda-testkit-en.zip) · [Deutsch](testkit/jellyqda-testkit-de.zip) –
   three **fictional** interviews about a community garden (`.docx` + `.txt`) and a checklist.
2. Set the user name in your QDA software to a pseudonym (e.g. *Tester*) – it is stored in the export.
3. Code along the checklist and export a **REFI-QDA project** (`.qdpx`).
4. Send it with software, version and your OK for CC0: by e-mail to jellyqda {@} systemli.org,
   or with the [donation form](https://github.com/thedivingshellyfish/jellyqda-converter/issues/new?template=donate.yml)
   (put the `.qdpx` into a ZIP first).

Donated files are published under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) in
[`tests/donated/`](tests/donated/) and converted automatically on every change – so the converter
keeps working with your software.

## Thank you

Everyone who donated a test file (or stays anonymous, as they wish):

*Nobody yet – be the first! 🪼*

## Structure

```
src/
  shell-head.html      HTML head + shared CSS (only the part up to </style> is used)
  converter-body.html  converter-specific CSS + page markup (element ids used by src/js/ui)
  js/                  the converter script – one function per file, see below
build.py               builds index.html (EN) and de/index.html (DE)
index.html             generated – do not edit by hand
de/index.html          generated – do not edit by hand
jellyqda-logo.svg      logo of the Converter (violet → pink), tab icon; also inline in src/converter-body.html
testkit/               test kit for data donations: src/<lang>/ (fictional interviews + checklist),
                       make_testkit.py builds jellyqda-testkit-{de,en}.zip (.docx + .txt) – commit the ZIPs
apple-touch-icon.png, icon-192.png, icon-512.png, manifest.webmanifest   app icon for the home screen
```

### JavaScript (`src/js/`)

Every function lives in its own file, named after the function
(`readProject` → `refi/read-project.js`). Each file starts with an English
comment explaining what it does, its parameters and where it is used.

The files are **plain scripts, not ES modules**: `build.py` concatenates them in
the order of its `JS_FILES` list into one strict-mode IIFE, so they all share one
scope. New files must be added to `JS_FILES` – the build fails otherwise.

The conversion is a pipeline of three steps:

```
.qdpx / .qdc ──readProject──▶ P ──buildModel──▶ M ──sqliteBytes──▶ .jellyqda
             (refi/)            (model/, text/)   (sqlite/)
```

| Folder    | Contents |
|-----------|----------|
| `core/`   | page language (`LANG`), user-facing errors (`fail`) |
| `i18n/`   | all texts in German and English, active dictionary `TX` |
| `zip/`    | minimal ZIP reader (index, inflate via `DecompressionStream`, text decoding) |
| `xml/`    | small DOM helpers (`kids`, `kid`, `attr`, `txt`, `noteRefs`, `parseXml`) |
| `refi/`   | step 1 – read REFI-QDA: codes, notes, variables, sources, cases, sets |
| `text/`   | text normalisation (LF, NFC) and conversion of coding positions |
| `model/`  | step 2 – build the rows of the jellyqda tables (documents, codes, codings, memos, cases + case members) |
| `sqlite/` | step 3 – write a SQLite 3 file without a library (table b-trees, and the index b-tree SQLite needs for the UNIQUE case names) |
| `ui/`     | rendering of the result, download, theme, event wiring |
| `main.js` | entry point (`init()`), exposes `window.__jq` for testing |

For debugging in the browser console:

```js
const P = await __jq.readProject(file);        // file: a File object
const M = await __jq.buildModel(P, file.name);
const bytes = __jq.sqliteBytes(M);
```

## Develop

```bash
python3 build.py              # rebuild index.html and de/index.html
python3 -m http.server 8000   # then open http://localhost:8000/
```

Edit only the files in `src/`, then run `build.py` and commit the generated pages as well.
`build.py` stops with an error if a file under `src/js/` is missing from `JS_FILES` (or vice versa).

## Test

`tests/roundtrip/run.sh` exports a jellyqda project as `.qdpx` (plus CRLF, BOM,
UTF-16, Windows-1252, MAXQDA-style and optionally QualCoder variants), converts
it back with the built page and compares everything with the original – see
[tests/roundtrip/README.md](tests/roundtrip/README.md). CI runs it in
`.github/workflows/roundtrip.yml`.

`tests/donated/check.js` converts every donated real export (MAXQDA, ATLAS.ti, NVivo, …) with the
built page and checks positions and counts – see [tests/donated/README.md](tests/donated/README.md).
No R needed: `python3 build.py && node tests/donated/check.js` (CI: job `donated`).

## Deploy

`.github/workflows/pages.yml` builds and publishes the site to GitHub Pages on every push to `main`.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## AI assistance

The jellyqda Converter is developed with AI assistance – with **Claude** (Anthropic) and **Mistral Vibe**.
Ideas, requirements and decisions come from the maintainer; changes are read and tested before
they are merged. Commits with AI contributions carry `Co-Authored-By` or the tool as author;
the first version (initial import) and work with Mistral Vibe are not marked one by one – from
now on every AI contribution is named. Why and how: [How jellyqda came about](https://github.com/thedivingshellyfish/jellyqda#how-jellyqda-came-about).

## License

MIT – see [LICENSE](LICENSE).
