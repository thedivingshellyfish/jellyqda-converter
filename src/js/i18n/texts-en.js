/**
 * i18n/texts-en.js – all user-visible English texts of the converter.
 *
 * Keys are looked up in two ways:
 *   - from HTML: elements with data-t="key" get the value as innerHTML
 *     (see ui/apply-texts.js). Arrays become <li> lists.
 *   - from JS: via the TX object (see i18n/tx.js), e.g. TX.w.notzip.
 * Values are functions when a text needs numbers or names inserted.
 * TX.w.* are the warnings/errors listed under "What was not carried over".
 *
 * Keep the set of keys identical to texts-de.js.
 */
const TEXTS_EN = {
  title: "jellyqda Converter", tagline: "QDA projects (REFI-QDA) → jellyqda, right in your browser",
  other: { href: "de/", label: "DE", title: "Deutsche Version" }, home: "https://thedivingshellyfish.github.io/jellyqda/", assistant: "https://thedivingshellyfish.github.io/jellyqda-assistant/",
  privT: "Your data stays on your computer.",
  privD: "The conversion happens entirely in this browser tab. Nothing is uploaded, there are no cookies and no tracking. You can also save the page and use it offline. Only your light/dark choice is stored in your browser. <strong>Hosting:</strong> the page is served by <a href=\"https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages#data-collection\">GitHub Pages</a> (GitHub, Inc., USA); GitHub logs your IP address for security purposes when you open it – we have no influence on this (<a href=\"https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement\">GitHub’s privacy statement</a>). Questions: jellyqda {@} systemli.org",
  s1: "Export from your QDA software", s1d: "Export your project in the <b>REFI-QDA</b> exchange format (file extension <code>.qdpx</code>) – MAXQDA, ATLAS.ti, NVivo and QualCoder, among others, offer it. In MAXQDA it is in the project’s export menu as “REFI-QDA Project” (depending on the version under <i>Home</i> or <i>Project → Export</i>). Only the code tree? Then “Code system as REFI-QDA codebook” (<code>.qdc</code>).",
  s1x: "<b>Tested so far: jellyqda and QualCoder</b>With every change, an automated test checks exports from jellyqda and QualCoder, plus simulated variants (Windows line endings, other text encodings, different position counting). <b style=\"margin-top:6px\">Not yet tested with real files: MAXQDA, ATLAS.ti, NVivo</b>They use the same standard and should work – but check the result with the sample and the notes in step 3. You use one of these programs? <a href=\"#donate\">Help us test with a fictional test kit</a> – 15 minutes, no real data.",
  donT: "Help test the converter – donate a test file", donD: "We can’t test MAXQDA, ATLAS.ti and NVivo ourselves. With our <b>test kit</b> you code three <b>fictional</b> interviews in your software for about 15 minutes, export them as <code>.qdpx</code> and send us the file. It becomes part of the automated tests – so the converter keeps working with your software.",
  donSteps: ["Download the test kit (three made-up interviews about a community garden, as .docx and .txt, plus a checklist).", "Set your user name in the QDA software to a pseudonym, e.g. <i>Tester</i> – it is stored in the export.", "Code along the checklist (codes, overlapping codings, memos, two variables) and export a <b>REFI-QDA project</b> (<code>.qdpx</code>).", "Send it by e-mail or via GitHub – with software, version and your OK for CC0."],
  donKit: "Download test kit (English)", donKitHref: "testkit/jellyqda-testkit-en.zip", donMail: "Send by e-mail", donGh: "Send via GitHub", donGhHref: "https://github.com/thedivingshellyfish/jellyqda-converter/issues/new?template=donate.yml",
  donMailNote: "The e-mail button opens your mail program with a prepared text – just attach the <code>.qdpx</code> file. GitHub only accepts ZIP files: put the <code>.qdpx</code> into a ZIP first.",
  donCC0: "Donated files are published under <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0 1.0</a> (public domain) as test data in this repository. That is why we ask for your OK, and why the interviews are fictional.",
  donThanks: "Thank you! 🪼 Everyone who donates a file is named in the <a href=\"https://github.com/thedivingshellyfish/jellyqda-converter#thank-you\">thank-you list</a> – or stays anonymous, as you like.",
  donMailSubj: "Converter test file", donMailBody: "Hello jellyqda team,\n\nhere is my test file for the converter (the .qdpx file is attached).\n\nSoftware and version: \nOperating system: \nChecklist – what worked, what didn’t: \nName for the thank-you list (or \"anonymous\"): \n\nI agree that my file is published under CC0 1.0 (public domain) as test data in the jellyqda-converter repository.\n",
  s2: "Drop the file here", drop: "Drag a <b>.qdpx</b> or <b>.qdc</b> file here", or: "or", pick: "Choose file",
  working: "Converting …", s3: "Check & save the result",
  k: ["Documents", "Codes", "Codings", "Memos", "Variables"],
  cases: "Cases", caseMembers: (d, p) => d + " document" + (d === 1 ? "" : "s") + " · " + p + " passage" + (p === 1 ? "" : "s"),
  origin: "Origin", tree: "Code tree", docs: "Documents", docCod: (n) => n + (n === 1 ? " coding" : " codings"), docChars: (n) => n.toLocaleString("en-GB") + " characters",
  sample: "Sample: are the markings right?", sampleD: "Randomly chosen codings with their marked text. If the excerpts fit the code, the positions were carried over correctly.",
  again: "New sample", check: "Position check", checkOk: (a, b) => "For " + a + " of " + b + " checkable markings the text matches the excerpt stored in the file.",
  checkNone: "The file has no text excerpts to compare – please check the sample by hand.",
  checkShift: (h) => "Note: positions were counted " + h + " and have been adjusted automatically.",
  warnT: "What was not carried over", noWarn: "Everything carried over – no notes.",
  fname: "File name", save: "Save as .jellyqda", saved: "Saved ✓",
  nextT: "Next steps in R",
  nextD: "Put the file into your project folder and open it like any jellyqda project. On first opening, jellyqda adds indexes and tables automatically.",
  nextTips: ["jellyqda not installed yet? The <a href=\"https://thedivingshellyfish.github.io/jellyqda/#install\">install guide</a> shows every step for your system – from R and RStudio to the first opened file.", "Interviews with timestamps? In the app under <b>Documents</b>, choose “Re-segment” → <b>speaker turns</b>.", "Keep the export as your original – the import is recorded in the jellyqda audit trail (<code>qda_export(\"audit\")</code>).", "Check a few passages in the app before you carry on."],
  resetBtn: "Convert another file",
  w: {
      transel: (n, k) => "“" + n + "”: " + k + " marking(s) in the transcript (time ranges) – can’t be carried over yet.",
    notzip: "This is not a valid .qdpx file (not a ZIP archive).", zip64: "Very large ZIP archives (ZIP64) are not supported yet.", noqde: "The archive has no project description project.qde.",
    xml: "The XML file is broken and can’t be read.", method: "Unknown compression in the ZIP archive.", nodecomp: "Your browser can’t unpack ZIP files. Please use a current Chrome, Edge, Firefox or Safari.",
    wrongtype: "Please choose a .qdpx or .qdc file.",
    pic: (n) => "Image “" + n + "” skipped (jellyqda handles text only).", media: (n) => "Audio/video “" + n + "” skipped – only an existing transcript is carried over.",
    notext: (n) => "“" + n + "” has no text in the export and was skipped.", pdfsel: (n, k) => "“" + n + "”: " + k + " marking(s) in the PDF layout (coordinates) – can’t be carried over.",
    outside: (n, k) => "“" + n + "”: " + k + " marking(s) outside the text skipped.", nocode: (k) => k + " coding(s) refer to unknown codes and were skipped.",
    dup: (a, b) => "Duplicate code name “" + a + "” renamed to “" + b + "”.", memo: "A top-level code was called “Memo” and was renamed to “Memo (MAXQDA)” (jellyqda reserves this name).",
    slash: (a) => "Replaced “/” in the code name “" + a + "” (jellyqda separates paths with “ / ”).", bom: "Removed a byte order mark at the start of a text.",
    links: (k) => k + " link(s) between items – jellyqda has no links.", graphs: (k) => k + " map(s)/graph(s) skipped.",
    casesEmpty: (l) => "Cases without assigned documents: " + l.map((x) => "“" + x + "”").join(", ") + " – carried over as cases (with description and case variables), but still empty. In jellyqda, assign documents or passages under “Documents → Cases …”.",
    casesQc: "This is due to QualCoder: it does not export which text documents belong to a case (only for pictures and audio). Tip: in QualCoder, first add a document variable with the case name – jellyqda turns it into the assignment in one step with qda_cases_from_variable().",
    casesLost: (k) => k + " case assignment(s) point to a document or passage that is not in the file – skipped.",
    notesel: (k) => k + " marking(s) inside memos without a document – the memos are carried over as project memos, with the position in the text.",
    noteselQc: (k) => k + " annotation(s) without a document – this is due to QualCoder: on export it links only the first annotation of each document. The others are carried over as project memos, with their position; in jellyqda you can create them again as passage memos.", users: (k) => "Users (" + k + ") are not carried over; memo creation dates are kept.",
    enc: (n) => "“" + n + "” was not UTF-8 and was re-encoded – please check special characters.", codeset: (k) => k + " code set(s) skipped (only document sets become variables)."
  },
  shift: { lf: "without the carriage returns (CR) of the line breaks", from1: "from 1", incl: "with an inclusive end", by1: "shifted by one", and: " and " },
  unexpected: "Unexpected error: ", defaultName: "project",
  looseSel: (s) => "[Marking without a document: characters " + s.map((x) => (x.s + 1) + "–" + x.e).join(", ") + "]",
  vSet: "Document set", projMemo: "Project description", descMemo: "Description", conv: "converted from",
  noname: "(no name)", foot: 'Part of <a href="https://thedivingshellyfish.github.io/jellyqda/">jellyqda</a> · <a href="https://thedivingshellyfish.github.io/jellyqda-assistant/">Assistant</a> · <a href="https://thedivingshellyfish.github.io/jellyqda-drift-and-play/">drift &amp; play</a> · <a href="https://github.com/thedivingshellyfish/jellyqda">GitHub</a>', themeDive: "Dive: dark theme", themeSurface: "Surface: light theme"
};
