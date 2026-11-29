#!/usr/bin/env bash
# tests/roundtrip/run.sh – round-trip test jellyqda -> .qdpx -> converter -> compare.
#
#   tests/roundtrip/run.sh [workdir]
#
# Needs: R with the jellyqda package, Python 3, Node.js with Playwright
# (+ Chromium). The working directory defaults to a fresh temp folder and is
# kept afterwards, so the generated files can be inspected.
#
# Optional QualCoder leg (jellyqda -> QualCoder import/export -> converter):
#   QUALCODER_SRC=/path/to/QualCoder/src     QualCoder checkout (its src/ folder)
#   QUALCODER_PYTHON=/path/to/venv/bin/python   Python with QualCoder's deps
#
# Steps:
#   1. make_project.R      build a jellyqda project, export original.qdpx
#   2. mutate_qdpx.py      CRLF / BOM / UTF-16 / CP1252 / MAXQDA-style variants
#   3. qualcoder_roundtrip.py   (optional) QualCoder variants
#   4. convert.js          run the built converter (index.html) on all variants
#   5. compare.R           compare with the original, write report.tsv
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
wd="${1:-$(mktemp -d -t jellyqda-roundtrip-XXXXXX)}"
mkdir -p "$wd"
export LC_ALL=C.UTF-8   # R must run in a UTF-8 locale for the test texts

echo "== working directory: $wd"
echo "== build the converter pages"
python3 "$root/build.py"

echo "== 1. jellyqda project + REFI-QDA export"
Rscript "$here/make_project.R" "$wd" >/dev/null
cat "$wd/frozen.tsv"

echo "== 2. variants"
python3 "$here/mutate_qdpx.py" "$wd"

if [ -n "${QUALCODER_SRC:-}" ]; then
  echo "== 3. QualCoder import/export"
  QT_QPA_PLATFORM=offscreen "${QUALCODER_PYTHON:-python3}" "$here/qualcoder_roundtrip.py" \
    "$QUALCODER_SRC" "$wd/original.qdpx" "$wd/variants" | grep -v '^\[QualCoder log\]'
else
  echo "== 3. QualCoder: skipped (set QUALCODER_SRC to include it)"
fi

echo "== 4. converter"
node "$here/convert.js" "$wd" "$root/index.html"

echo "== 5. compare"
Rscript "$here/compare.R" "$wd"
