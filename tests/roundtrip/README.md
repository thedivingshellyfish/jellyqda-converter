# Round-trip test

Checks the converter against real REFI-QDA exports:

```
jellyqda project ──qda_export_qdpx()──▶ original.qdpx ──▶ variants/*.qdpx
                                                │
                       (optional) QualCoder import + export
                                                ▼
              converter (index.html, headless Chromium) ──▶ converted/*.jellyqda
                                                ▼
                         compare with the original project ──▶ report.tsv
```

```bash
tests/roundtrip/run.sh                    # temp working directory
tests/roundtrip/run.sh /tmp/rt            # or a fixed one, kept for inspection
```

Needs R with **jellyqda**, Python 3 and Node.js with **Playwright** (Chromium).
For the QualCoder leg, also set `QUALCODER_SRC` (the `src/` folder of a
[QualCoder](https://github.com/ccbogel/QualCoder) checkout) and
`QUALCODER_PYTHON` (a Python with QualCoder's dependencies, see
`.github/workflows/roundtrip.yml`; the AI packages are not needed).

## Files

| File | Step |
|------|------|
| `make_project.R` | builds a jellyqda project from input files with CRLF, lone CR, UTF-8 BOM, UTF-16 LE BOM, Windows-1252, NFD, emoji and a long text; nested codes, guideline, codings with comment/paraphrase, all memo kinds, variables, cases (whole documents, a passage, an empty case); exports `original.qdpx` |
| `mutate_qdpx.py` | derives variants of the same project: `crlf`, `bom_utf8`, `utf16le`, `cp1252`, `crlf_bom`, `maxqda_shift` (excerpts + 1-based inclusive positions) |
| `qualcoder_roundtrip.py` | optional: imports `original.qdpx` into QualCoder and exports it again (`qualcoder`, `qualcoder_maxqda_endings`); then adds content the way QualCoder stores it – file, code and project memo, journal entry, two annotations in one document, a case with a whole document and a passage – and exports `qualcoder_native` (+ `qualcoder_native_expect.json`) for the direction QualCoder → jellyqda |
| `convert.js` | runs the built converter on every variant via `window.__jq` |
| `compare.R` | compares every converted file with the original (see below) |
| `run.sh` | runs all steps |

## What is compared

Per variant: the file opens with `qda_open()`; document names and frozen texts
are identical; same code tree, colours, guideline text; codings at the same
positions **and** with the same marked text; comment/paraphrase/generalisation
kept; passage memos at the same place; document/code/project memos present;
the same number of memos per kind; document variables kept; cases with the same
name, description and variables, and the same members (whole documents, and
passages with the same marked text).
Before that, `jellyqda import` checks that jellyqda itself imported every
input file without keeping a byte order mark.

Not compared, because REFI-QDA can't carry it: row ids, anchor/rule as separate
fields (they end up in the code description), paraphrase/generalisation as
separate fields (in the coding comment), memo titles, segments, the audit trail.

Variants that passed through QualCoder report known QualCoder losses as `LOSS`
(listed with reasons in `KNOWN_LOSSES` in `compare.R`) instead of `FAIL`.
`memos: content arrived (possibly merged)` checks that the text of every
memo still arrives where QualCoder has only one memo field (code memos end
up in the code description, several project memos in one).

`qualcoder_native` (QualCoder → jellyqda) is not compared with the original
but checked on its own: file memo → document memo, code memo → code
description, project memo and journal → project memos, annotation → passage
memo at the same text. Two QualCoder export limits are expected as `LOSS`,
and the converter must name them in its warnings: text documents of a case
are not exported (only pictures/audio get a `<SourceRef>`), and only the
first annotation of each document is linked to it.

## On GitHub Actions

`.github/workflows/roundtrip.yml` runs the test on every push and pull request,
with jellyqda installed from its `main` branch. If the converter relies on a
jellyqda change that is not merged yet, the `jellyqda import` check fails
until it is – or start the workflow by hand (*Actions → roundtrip → Run
workflow*) with `jellyqda_ref` set to the jellyqda branch. The QualCoder job
installs QualCoder's Python packages plus the system libraries of PyQt6's
QtMultimedia (`libva*`, `libdrm2`, `libpulse0`, …) and may fail without
failing the workflow.
