/**
 * i18n/texts-de.js – all user-visible German texts of the converter.
 *
 * Keys are looked up in two ways:
 *   - from HTML: elements with data-t="key" get the value as innerHTML
 *     (see ui/apply-texts.js). Arrays become <li> lists.
 *   - from JS: via the TX object (see i18n/tx.js), e.g. TX.w.notzip.
 * Values are functions when a text needs numbers or names inserted.
 * TX.w.* are the warnings/errors listed under "What was not carried over".
 *
 * Keep the set of keys identical to texts-en.js.
 */
const TEXTS_DE = {
  title: "jellyqda Converter", tagline: "QDA-Projekte (REFI-QDA) → jellyqda, direkt im Browser",
  other: { href: "../", label: "EN", title: "English version" }, home: "https://thedivingshellyfish.github.io/jellyqda/de/", assistant: "https://thedivingshellyfish.github.io/jellyqda-assistant/de/",
  privT: "Deine Daten bleiben auf deinem Rechner.",
  privD: "Die Umwandlung passiert vollständig in diesem Browser-Tab. Es wird nichts hochgeladen, es gibt keine Cookies und kein Tracking. Du kannst die Seite auch speichern und offline benutzen. Gespeichert wird nur die Hell/Dunkel-Wahl in deinem Browser. <strong>Hosting:</strong> Die Seite liegt bei <a href=\"https://docs.github.com/de/pages/getting-started-with-github-pages/about-github-pages#data-collection\">GitHub Pages</a> (GitHub, Inc., USA); GitHub speichert beim Aufruf aus Sicherheitsgründen deine IP-Adresse – darauf haben wir keinen Einfluss (<a href=\"https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement\">Datenschutzerklärung von GitHub</a>). Fragen: jellyqda {@} systemli.org",
  s1: "Aus deiner QDA-Software exportieren", s1d: "Exportiere dein Projekt im Austauschformat <b>REFI-QDA</b> (Dateiendung <code>.qdpx</code>) – das bieten u. a. MAXQDA, ATLAS.ti, NVivo und QualCoder an. In MAXQDA findest du das im Export-Menü des Projekts als „REFI-QDA-Projekt“ (je nach Version unter <i>Start</i> bzw. <i>Projekt → Exportieren</i>). Nur den Codebaum? Dann „Codesystem als REFI-QDA-Codebuch“ (<code>.qdc</code>).",
  s1x: "<b>Bisher getestet: jellyqda und QualCoder</b>Bei jeder Änderung prüft ein automatischer Test Exporte aus jellyqda und QualCoder, dazu nachgestellte Varianten (Windows-Zeilenenden, andere Zeichenkodierungen, abweichende Positionszählung). <b style=\"margin-top:6px\">Noch nicht mit echten Dateien getestet: MAXQDA, ATLAS.ti, NVivo</b>Sie nutzen denselben Standard und sollten funktionieren – prüf das Ergebnis aber anhand der Stichprobe und der Hinweise in Schritt 3. Du nutzt eines dieser Programme? <a href=\"#donate\">Hilf beim Testen mit einem fiktiven Test-Kit</a> – 15 Minuten, keine echten Daten.",
  donT: "Hilf beim Testen – spende eine Testdatei", donD: "MAXQDA, ATLAS.ti und NVivo können wir selbst nicht testen. Mit unserem <b>Test-Kit</b> kodierst du etwa 15 Minuten lang drei <b>erfundene</b> Interviews in deiner Software, exportierst sie als <code>.qdpx</code> und schickst uns die Datei. Sie wird Teil der automatischen Tests – so funktioniert der Converter auch künftig mit deiner Software.",
  donSteps: ["Test-Kit herunterladen (drei ausgedachte Interviews über einen Gemeinschaftsgarten, als .docx und .txt, dazu eine Checkliste).", "Den Benutzernamen in der QDA-Software auf ein Pseudonym stellen, z. B. <i>Tester</i> – er wird im Export mitgespeichert.", "Nach Checkliste kodieren (Codes, überlappende Codierungen, Memos, zwei Variablen) und als <b>REFI-QDA-Projekt</b> (<code>.qdpx</code>) exportieren.", "Per E-Mail oder über GitHub schicken – mit Software, Version und deinem OK für CC0."],
  donKit: "Test-Kit herunterladen (Deutsch)", donKitHref: "../testkit/jellyqda-testkit-de.zip", donMail: "Per E-Mail schicken", donGh: "Über GitHub schicken", donGhHref: "https://github.com/thedivingshellyfish/jellyqda-converter/issues/new?template=donate.yml",
  donMailNote: "Der E-Mail-Knopf öffnet dein Mailprogramm mit einem vorbereiteten Text – häng nur noch die <code>.qdpx</code>-Datei an. GitHub nimmt nur ZIP-Dateien: pack die <code>.qdpx</code> vorher in ein ZIP.",
  donCC0: "Gespendete Dateien werden unter <a href=\"https://creativecommons.org/publicdomain/zero/1.0/deed.de\">CC0 1.0</a> (gemeinfrei) als Testdaten in diesem Repository veröffentlicht. Deshalb fragen wir nach deinem OK – und deshalb sind die Interviews erfunden.",
  donThanks: "Danke! 🪼 Alle, die eine Datei spenden, werden in der <a href=\"https://github.com/thedivingshellyfish/jellyqda-converter#thank-you\">Danke-Liste</a> genannt – oder bleiben anonym, ganz wie du magst.",
  donMailSubj: "Converter-Testdatei", donMailBody: "Hallo jellyqda-Team,\n\nhier ist meine Testdatei für den Converter (die .qdpx-Datei hängt an).\n\nSoftware und Version: \nBetriebssystem: \nCheckliste – was hat geklappt, was nicht: \nName für die Danke-Liste (oder „anonym“): \n\nIch bin einverstanden, dass meine Datei unter CC0 1.0 (gemeinfrei) als Testdatei im jellyqda-converter-Repository veröffentlicht wird.\n",
  s2: "Datei hier ablegen", drop: "<b>.qdpx</b> oder <b>.qdc</b> hierher ziehen", or: "oder", pick: "Datei auswählen",
  working: "Wird umgewandelt …", s3: "Ergebnis prüfen & speichern",
  k: ["Dokumente", "Codes", "Codings", "Memos", "Variablen"],
  cases: "Fälle", caseMembers: (d, p) => d + " Dokument" + (d === 1 ? "" : "e") + " · " + p + " Textstelle" + (p === 1 ? "" : "n"),
  origin: "Herkunft", tree: "Codebaum", docs: "Dokumente", docCod: (n) => n + (n === 1 ? " Coding" : " Codings"), docChars: (n) => n.toLocaleString("de-DE") + " Zeichen",
  sample: "Stichprobe: Stimmen die Markierungen?", sampleD: "Zufällig ausgewählte Codings mit dem markierten Text. Wenn die Ausschnitte zum Code passen, sind die Positionen richtig übernommen.",
  again: "Neue Stichprobe", check: "Positions-Check", checkOk: (a, b) => "Bei " + a + " von " + b + " prüfbaren Markierungen stimmt der Text mit dem mitgelieferten Ausschnitt überein.",
  checkNone: "Die Datei enthält keine Textausschnitte zum Vergleichen – bitte die Stichprobe von Hand prüfen.",
  checkShift: (h) => "Hinweis: Die Positionen waren " + h + " gezählt und wurden automatisch angepasst.",
  warnT: "Was nicht übernommen wurde", noWarn: "Alles übernommen – keine Hinweise.",
  fname: "Dateiname", save: "Als .jellyqda speichern", saved: "Gespeichert ✓",
  nextT: "So geht’s weiter in R",
  nextD: "Lege die Datei in deinen Projektordner und öffne sie wie jedes jellyqda-Projekt. Beim ersten Öffnen ergänzt jellyqda automatisch Indizes und Tabellen.",
  nextTips: ["jellyqda noch nicht installiert? Die <a href=\"https://thedivingshellyfish.github.io/jellyqda/de/#install\">Installationsanleitung</a> zeigt jeden Schritt für dein System – von R und RStudio bis zur ersten geöffneten Datei.", "Interviews mit Zeitmarken? In der App bei <b>Dokumente</b> „Segmente neu einteilen“ → <b>Sprecherwechsel</b> wählen.", "Behalte den Export als Original auf – der Import steht im jellyqda-Protokoll (<code>qda_export(\"audit\")</code>).", "Prüfe ein paar Stellen direkt in der App, bevor du weiterarbeitest."],
  resetBtn: "Andere Datei umwandeln",
  w: {
      transel: (n, k) => "„" + n + "“: " + k + " Markierung(en) im Transkript (Zeitmarken-Bereiche) – noch nicht übertragbar.",
    notzip: "Das ist keine gültige .qdpx-Datei (kein ZIP-Archiv).", zip64: "Sehr große ZIP-Archive (ZIP64) werden noch nicht unterstützt.", noqde: "Im Archiv fehlt die Projektbeschreibung project.qde.",
    xml: "Die XML-Datei ist fehlerhaft und kann nicht gelesen werden.", method: "Unbekannte Komprimierung im ZIP-Archiv.", nodecomp: "Dein Browser kann keine ZIP-Dateien entpacken. Bitte einen aktuellen Chrome, Edge, Firefox oder Safari verwenden.",
    wrongtype: "Bitte eine .qdpx- oder .qdc-Datei wählen.",
    pic: (n) => "Bild „" + n + "“ übersprungen (jellyqda kann nur Text).", media: (n) => "Audio/Video „" + n + "“ übersprungen – nur ein vorhandenes Transkript wird übernommen.",
    notext: (n) => "„" + n + "“ hat keinen Text im Export und wurde übersprungen.", pdfsel: (n, k) => "„" + n + "“: " + k + " Markierung(en) im PDF-Layout (Koordinaten) – nicht übertragbar.",
    outside: (n, k) => "„" + n + "“: " + k + " Markierung(en) außerhalb des Textes übersprungen.", nocode: (k) => k + " Coding(s) verweisen auf unbekannte Codes und wurden übersprungen.",
    dup: (a, b) => "Doppelter Code-Name „" + a + "“ umbenannt in „" + b + "“.", memo: "Ein Hauptcode hieß „Memo“ und wurde in „Memo (MAXQDA)“ umbenannt (jellyqda reserviert diesen Namen).",
    slash: (a) => "„/“ im Code-Namen „" + a + "“ ersetzt (jellyqda trennt Pfade mit „ / “).", bom: "Byte-Order-Mark am Textanfang entfernt.",
    links: (k) => k + " Verknüpfung(en) zwischen Elementen (Links) gibt es in jellyqda nicht.", graphs: (k) => k + " Map(s)/Grafik(en) übersprungen.",
    casesEmpty: (l) => "Fälle ohne zugeordnete Dokumente: " + l.map((x) => "„" + x + "“").join(", ") + " – als Fall übernommen (mit Beschreibung und Fallvariablen), aber noch leer. In jellyqda unter „Dokumente → Fälle …“ Dokumente oder Textstellen zuordnen.",
    casesQc: "Das liegt an QualCoder: Es exportiert nicht, welche Textdokumente zu einem Fall gehören (nur bei Bildern und Audio). Tipp: Leg in QualCoder vorher eine Dokumentvariable mit dem Fallnamen an – daraus macht jellyqda mit qda_cases_from_variable() die Zuordnung in einem Schritt.",
    casesLost: (k) => k + " Zuordnung(en) zu Fällen zeigen auf ein Dokument oder eine Textstelle, die es in der Datei nicht gibt – übersprungen.",
    notesel: (k) => k + " Markierung(en) innerhalb von Memos ohne Dokument – die Memos sind als Projekt-Memos übernommen, mit der Position im Text.",
    noteselQc: (k) => k + " Annotation(en) ohne Dokument – das liegt an QualCoder: Es verknüpft beim Export nur die erste Annotation je Dokument. Die übrigen sind als Projekt-Memos übernommen, mit ihrer Position; in jellyqda kannst du sie dort als Textstellen-Memo neu anlegen.", users: (k) => "Benutzer:innen (" + k + ") werden nicht übernommen; Erstellungsdaten der Memos bleiben erhalten.",
    enc: (n) => "„" + n + "“ war nicht UTF-8 und wurde umkodiert – bitte Umlaute prüfen.", codeset: (k) => k + " Code-Set(s) übersprungen (nur Dokument-Sets werden zu Variablen)."
  },
  shift: { lf: "ohne Wagenrücklauf (CR) in den Zeilenumbrüchen", from1: "ab 1", incl: "mit eingeschlossenem Ende", by1: "um eine Stelle verschoben", and: " und " },
  unexpected: "Unerwarteter Fehler: ", defaultName: "projekt",
  looseSel: (s) => "[Markierung ohne Dokument: Zeichen " + s.map((x) => (x.s + 1) + "–" + x.e).join(", ") + "]",
  vSet: "Dokumentset", projMemo: "Projektbeschreibung", descMemo: "Beschreibung", conv: "umgewandelt aus",
  noname: "(ohne Namen)", foot: 'Teil von <a href="https://thedivingshellyfish.github.io/jellyqda/de/">jellyqda</a> · <a href="https://thedivingshellyfish.github.io/jellyqda-assistant/de/">Assistenz</a> · <a href="https://thedivingshellyfish.github.io/jellyqda-drift-and-play/de/">drift &amp; play</a> · <a href="https://github.com/thedivingshellyfish/jellyqda">GitHub</a>', themeDive: "Abtauchen: dunkles Design", themeSurface: "Auftauchen: helles Design"
};
