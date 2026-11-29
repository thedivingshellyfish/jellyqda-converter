#!/usr/bin/env python3
"""tests/roundtrip/mutate_qdpx.py – derive .qdpx variants from one export.

    python3 mutate_qdpx.py <workdir>

Reads <workdir>/original.qdpx (written by make_project.R) and writes
<workdir>/variants/<name>.qdpx. Every variant describes *the same project*,
encoded the way other exporters do it, so the converter must produce the
same result for all of them (compare.R checks this):

  as_exported   unchanged jellyqda export (UTF-8, LF, standard positions)
  crlf          source files with CRLF line breaks; positions recomputed,
                because REFI-QDA counts the CR as a character
  bom_utf8      UTF-8 byte order mark in front of every source file
                (not part of the text, positions unchanged)
  utf16le       source files in UTF-16 LE with BOM
  cp1252        source files in Windows-1252 where possible (texts with
                emoji stay UTF-8) – the converter re-encodes with a warning
  crlf_bom      CRLF + UTF-8 BOM together (typical Windows exporter)
  maxqda_shift  every selection carries its marked text (name="…", as MAXQDA
                does) and positions are 1-based with an inclusive end – the
                converter has to detect and undo this (text/detect-shift.js)

Only the standard library is used.
"""
import html
import re
import sys
import zipfile
from pathlib import Path

wd = Path(sys.argv[1])
src_zip = zipfile.ZipFile(wd / "original.qdpx")
qde = src_zip.read("project.qde").decode("utf-8")
texts = {n: src_zip.read(n).decode("utf-8") for n in src_zip.namelist() if n.startswith("sources/") and n.endswith(".txt")}

SOURCE_RE = re.compile(r'(<TextSource guid="([^"]+)"[^>]*>)(.*?)(</TextSource>)', re.S)
SEL_RE = re.compile(r'<PlainTextSelection ([^>]*?)startPosition="(\d+)" endPosition="(\d+)"')


def map_selections(fn):
    """Rewrite all selection positions; fn(text, start, end) -> (start, end, extra_attrs)."""
    def per_source(m):
        text = texts["sources/" + m.group(2) + ".txt"]
        def per_sel(s):
            a, b, extra = fn(text, int(s.group(2)), int(s.group(3)))
            return f'<PlainTextSelection {s.group(1)}{extra}startPosition="{a}" endPosition="{b}"'
        return m.group(1) + SEL_RE.sub(per_sel, m.group(3)) + m.group(4)
    return SOURCE_RE.sub(per_source, qde)


def crlf_positions(text, a, b):
    # each LF before a position becomes CR LF -> one more character
    return a + text[:a].count("\n"), b + text[:b].count("\n"), ""


def maxqda_positions(text, a, b):
    excerpt = html.escape(text[a:b], quote=True).replace("\n", "&#10;")
    return a + 1, b, f'name="{excerpt}" '


def cp1252_or_utf8(t):
    try:
        return t.encode("cp1252")
    except UnicodeEncodeError:
        return t.encode("utf-8")


VARIANTS = {
    "as_exported": (qde, lambda t: t.encode("utf-8")),
    "crlf": (map_selections(crlf_positions), lambda t: t.replace("\n", "\r\n").encode("utf-8")),
    "bom_utf8": (qde, lambda t: b"\xef\xbb\xbf" + t.encode("utf-8")),
    "utf16le": (qde, lambda t: b"\xff\xfe" + t.encode("utf-16-le")),
    "cp1252": (qde, cp1252_or_utf8),
    "crlf_bom": (map_selections(crlf_positions), lambda t: b"\xef\xbb\xbf" + t.replace("\n", "\r\n").encode("utf-8")),
    "maxqda_shift": (map_selections(maxqda_positions), lambda t: t.encode("utf-8")),
}

out = wd / "variants"
out.mkdir(exist_ok=True)
for name, (xml, encode) in VARIANTS.items():
    with zipfile.ZipFile(out / f"{name}.qdpx", "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("project.qde", xml.encode("utf-8"))
        for path, t in texts.items():
            z.writestr(path, encode(t))
    print(f"variants/{name}.qdpx")
