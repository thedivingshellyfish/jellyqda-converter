#!/usr/bin/env python3
"""Baut den jellyqda Converter aus src/ – je Sprache eine eigenständige HTML-Datei.

    python3 build.py

    index.html     (EN)  = CSS aus src/shell-head.html + src/converter-body.html + src/converter.js
    de/index.html  (DE)  = dasselbe mit lang="de" (Texte wählt converter.js anhand von <html lang>)
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
read = lambda name: (SRC / name).read_text(encoding="utf-8")

head = read("shell-head.html")
css_head = head[: head.index("</style>")]
body, js = read("converter-body.html"), read("converter.js")

PAGES = [
    # (Ausgabe, Sprache, Titel, Beschreibung, Pfad zum Logo)
    ("index.html", "en", "jellyqda Converter",
     "Convert MAXQDA, ATLAS.ti or NVivo projects (REFI-QDA, .qdpx) into a jellyqda project file – entirely in your browser, no upload.",
     "jellyqda-logo.svg"),
    ("de/index.html", "de", "jellyqda Converter",
     "MAXQDA-, ATLAS.ti- oder NVivo-Projekte (REFI-QDA, .qdpx) in eine jellyqda-Projektdatei umwandeln – komplett im Browser, ohne Upload.",
     "../jellyqda-logo.svg"),
]
for out, lang, title, desc, icon in PAGES:
    html = css_head + body + js + "\n</script>\n</body>\n</html>\n"
    for key, val in (("@LANG@", lang), ("@TITLE@", title), ("@DESC@", desc), ("@ICON@", icon)):
        html = html.replace(key, val)
    target = ROOT / out
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")
    print(f"{out}: {len(html.encode()) // 1024} KB")
