# tests/roundtrip/make_project.R
#
# Step 1 of the round-trip test: build a jellyqda project that uses every
# feature the REFI-QDA export covers, then export it with qda_export_qdpx().
#
#   Rscript make_project.R <workdir>
#
# Writes into <workdir>:
#   inputs/*.txt          source files with tricky encodings / line endings
#   original.jellyqda     the jellyqda project (reference for compare.R)
#   original.qdpx         its REFI-QDA export (input for the converter)
#   frozen.tsv            per document: name, length, first code point (hex)
#                         – shows how jellyqda itself froze each input
#
# The input files deliberately cover what real exports bring along:
# CRLF and lone-CR line endings, UTF-8 with BOM, UTF-16 LE with BOM,
# Windows-1252, decomposed umlauts (NFD), emoji outside the BMP (they count
# as one character in REFI-QDA and jellyqda, but as two in JS strings),
# XML special characters and a long text that needs SQLite overflow pages.

suppressPackageStartupMessages(library(jellyqda))
args <- commandArgs(trailingOnly = TRUE)
if (!l10n_info()[["UTF-8"]]) stop("run with a UTF-8 locale, e.g. LC_ALL=C.UTF-8")
wd <- normalizePath(if (length(args)) args[1] else tempfile("roundtrip"), mustWork = FALSE)
dir.create(file.path(wd, "inputs"), recursive = TRUE, showWarnings = FALSE)
set.seed(42)

# --- input files (raw bytes, so R doesn't touch encodings) ---------------------
utf8 <- function(s) charToRaw(enc2utf8(s))
bom8 <- as.raw(c(0xef, 0xbb, 0xbf))
nfd <- function(s) stringi::stri_trans_nfd(s)
body <- function(eol) paste(c(
  "I: Wie hast du die Zeit erlebt? 😀",
  "B: Schön & anstrengend – \"wirklich\" <sehr> viel Arbeit.",
  "I: Und danach?",
  "B: Danach kam die Ruhe. Größere Pläne hatte ich nicht."), collapse = eol)
inputs <- list(
  "01_lf_utf8.txt"     = utf8(body("\n")),
  "02_crlf.txt"        = utf8(paste0(body("\r\n"), "\r\n")),
  "03_bom_utf8.txt"    = c(bom8, utf8(body("\r\n"))),
  "04_utf16le_bom.txt" = c(as.raw(c(0xff, 0xfe)), iconv(body("\r\n"), "UTF-8", "UTF-16LE", toRaw = TRUE)[[1]]),
  "05_cp1252.txt"      = iconv(gsub("😀", ":)", body("\r\n")), "UTF-8", "CP1252", toRaw = TRUE)[[1]],
  "06_nfd_cr.txt"      = utf8(paste0(nfd(body("\r")), "  \r\r")),
  "07_long.txt"        = utf8(paste(sprintf("Absatz %d: Über %d Wörter mit ä, ö, ü und 🌍 – Zeile %d.", 1:600, 1:600 * 7, 1:600), collapse = "\r\n"))
)
for (f in names(inputs)) writeBin(inputs[[f]], file.path(wd, "inputs", f))

# --- project ------------------------------------------------------------------
proj <- file.path(wd, "original.jellyqda")
unlink(proj)
qda_open(proj)
# One file at a time: a file jellyqda can't import is recorded, not fatal.
import_status <- vapply(names(inputs), function(f) tryCatch({
  suppressMessages(qda_import(file.path(wd, "inputs", f), copy_originals = FALSE)); "ok"
}, error = function(e) paste("import failed:", gsub("[\r\n\t]+", " ", conditionMessage(e)))), "")
con <- jellyqda:::qda_con()
src <- DBI::dbGetQuery(con, "SELECT id, name, frozen_text FROM sources ORDER BY id")

# How did jellyqda freeze each input? (BOM kept? encoding guessed?)
first_cp <- vapply(src$frozen_text, function(t) sprintf("U+%04X", utf8ToInt(substr(t, 1, 1))), "")
frozen <- data.frame(name = names(inputs), import = import_status)
frozen$chars <- nchar(src$frozen_text)[match(frozen$name, src$name)]
frozen$first <- first_cp[match(frozen$name, src$name)]
write.table(frozen, file.path(wd, "frozen.tsv"), sep = "\t", row.names = FALSE, quote = FALSE)

# code tree: nested, colours, duplicate labels under different parents, guideline
qda_code_add("Erleben", color = "#56B4E9", description = "Wie die Zeit erlebt wurde")
qda_code_add("positiv", parent = "Erleben", color = "#009E73")
qda_code_add("negativ", parent = "Erleben")
qda_code_add("Zukunft", color = "#d55e00")
qda_code_add("positiv ", parent = "Zukunft")          # same label, other parent
qda_code_add("Sonderzeichen & <Tags>")
qda_code_guide("Zukunft", definition = "Aussagen über später", anchor = "Größere Pläne", rule = "Nur explizite Aussagen")
codes <- DBI::dbGetQuery(con, "SELECT id, label, parent_id FROM codes ORDER BY id")

# codings at text positions found by search (positions = code points, 1-based)
at <- function(sid, pattern) {
  t <- src$frozen_text[src$id == sid]
  m <- regexpr(pattern, t, fixed = TRUE)
  if (m < 0) stop("pattern not found in source ", sid, ": ", pattern)
  c(start = as.integer(m), end = as.integer(m) + nchar(pattern) - 1L)
}
code_id <- function(i) codes$id[i]
for (sid in src$id[src$name != "07_long.txt"]) {
  nm <- src$name[src$id == sid]
  p <- at(sid, if (nm == "05_cp1252.txt") "Wie hast du die Zeit erlebt? :)" else "Wie hast du die Zeit erlebt? 😀")
  qda_code(sid, code_id(1), start = p[[1]], end = p[[2]], memo = "Frage – erste")
  p <- at(sid, "anstrengend")
  qda_code(sid, code_id(3), start = p[[1]], end = p[[2]])
  p <- at(sid, "Schön")
  c1 <- qda_code(sid, code_id(2), start = p[[1]], end = p[[2]])
  qda_coding_set_summary(c1$id, paraphrase = "schöne Zeit", generalization = "positiv erlebt")
  p <- at(sid, "Größere Pläne hatte ich nicht.")       # ends at the very end of the text
  qda_code(sid, code_id(5), start = p[[1]], end = p[[2]])
  p <- at(sid, "\"wirklich\" <sehr>")
  qda_code(sid, code_id(6), start = p[[1]], end = p[[2]])
  qda_memo_add("Passagen-Memo mit Ümläut", source = sid, start = p[[1]], end = p[[2]], title = "Passage")
  qda_memo_add("Dokument-Memo zu Doc", source = sid)
}
long <- src$id[src$name == "07_long.txt"]
lt <- src$frozen_text[src$id == long]; L <- nchar(lt)
for (k in 1:400) {
  s <- sample.int(L - 40, 1); e <- s + sample(3:39, 1)
  qda_code(long, code_id(sample(1:6, 1)), start = s, end = e)
}
qda_memo_add("Code-Memo zu Zukunft", code = "Zukunft")
qda_memo_add("Projekt-Memo: worum es geht", title = "Überblick")
qda_memo_add("Projekt-Memo ohne Titel")

# variables and cases
for (sid in src$id) qda_source_set_var(sid, "Gruppe", if (sid %% 2) "A" else "B")
qda_source_set_var(src$id[1], "Alter", "34")
qda_case_add("Person 1", sources = src$id[1:2])
qda_case_set_var("Person 1", "Geschlecht", "w")
# a case with a passage (e.g. one speaker of a group interview) and a
# description, and an empty case (both since jellyqda-converter writes
# real jellyqda cases)
qda_case_add("Gruppe – Sprecherin B", description = "Teilnehmerin der Gruppe")
qda_case_assign("Gruppe – Sprecherin B", source = src$id[7], start = 40L, end = 120L)
qda_case_add("Noch leer")

qda_export_qdpx(file.path(wd, "original.qdpx"), user = "Test")
qda_close()
cat("project:", proj, "\nexport: ", file.path(wd, "original.qdpx"), "\n")
