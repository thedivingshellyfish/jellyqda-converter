#!/usr/bin/env python3
"""Build the test kits for data donations: testkit/jellyqda-testkit-{de,en}.zip

    python3 testkit/make_testkit.py

Source: testkit/src/<lang>/ – three fictional interviews (.txt, UTF-8) and the
checklist (LIES-MICH.txt / READ-ME.txt). Edit the texts there, then run this
script and commit the ZIPs (the pages link to them; pages.yml publishes them).

Each ZIP holds one folder jellyqda-testkit/ with
    LIES-MICH.txt | READ-ME.txt    the checklist (what to code, how to send)
    interview_0*.docx              the interviews as Word files (generated here)
    txt/interview_0*.txt           the same as plain text, for software without .docx

The .docx files are minimal Office Open XML written by hand (one paragraph
per text line, no libraries needed). All ZIP entries get a fixed date, so the
output is byte-identical as long as the sources don't change – git only sees
real changes.
"""
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"
FIXED = (2026, 1, 1, 0, 0, 0)
README = {"de": "LIES-MICH.txt", "en": "READ-ME.txt"}

CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""

RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>"""

# author "jellyqda test kit" on purpose: no personal name ends up in the file
CORE = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>{title}</dc:title><dc:creator>jellyqda test kit</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">2026-01-01T00:00:00Z</dcterms:created>
</cp:coreProperties>"""


def entry(z, name, data):
    info = zipfile.ZipInfo(name, FIXED)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    z.writestr(info, data)


def docx_bytes(text, title):
    """A minimal .docx: one <w:p> per line, empty lines become empty paragraphs."""
    paras = []
    for line in text.rstrip("\n").split("\n"):
        if line:
            paras.append(f'<w:p><w:r><w:t xml:space="preserve">{escape(line)}</w:t></w:r></w:p>')
        else:
            paras.append("<w:p/>")
    doc = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
           '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
           + "".join(paras) + "</w:body></w:document>")
    import io
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        entry(z, "[Content_Types].xml", CONTENT_TYPES)
        entry(z, "_rels/.rels", RELS)
        entry(z, "docProps/core.xml", CORE.format(title=escape(title)))
        entry(z, "word/document.xml", doc)
    return buf.getvalue()


def build(lang):
    src = SRC / lang
    out = HERE / f"jellyqda-testkit-{lang}.zip"
    with zipfile.ZipFile(out, "w") as z:
        entry(z, f"jellyqda-testkit/{README[lang]}", (src / README[lang]).read_text(encoding="utf-8"))
        for f in sorted(src.glob("interview_*.txt")):
            text = f.read_text(encoding="utf-8")
            entry(z, f"jellyqda-testkit/{f.stem}.docx", docx_bytes(text, f.stem))
            entry(z, f"jellyqda-testkit/txt/{f.name}", text)
    return out


if __name__ == "__main__":
    for lang in ("de", "en"):
        p = build(lang)
        print(f"{p.relative_to(HERE.parent)}  {p.stat().st_size:,} bytes")
