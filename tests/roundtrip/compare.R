# tests/roundtrip/compare.R
#
# Step 4 of the round-trip test: compare every converted project with the
# original jellyqda project.
#
#   Rscript compare.R <workdir>
#
# For each <workdir>/converted/<variant>.jellyqda:
#   - open it with jellyqda (qda_open adds indexes/tables – proves that
#     jellyqda accepts the file) and read codings through the public API
#   - compare it table by table with <workdir>/original.jellyqda
#
# What REFI-QDA can't carry and is therefore *expected* to differ (not
# checked strictly):
#   - row ids (the converter numbers codes in tree order)
#   - anchor / coding rule: exported into the code description
#   - paraphrase / generalisation: exported into the coding comment
#   - memo titles: the export names untitled memos by their kind
#   - case member ids and order (cases are compared by name)
#   - the export's project description becomes an extra project memo
#   - copies of memos in descriptions (jellyqda >= 0.10.1 writes them for
#     QualCoder): the converter must drop them, so the counts per kind
#     stay the same
#
# Variants that went through another program additionally lose what that
# program drops; those checks are listed in KNOWN_LOSSES and reported as
# LOSS (with the reason) instead of FAIL.
#
# Writes <workdir>/report.tsv and prints a summary. Exit status 1 if any
# check failed.

suppressPackageStartupMessages(library(jellyqda))
args <- commandArgs(trailingOnly = TRUE)
wd <- normalizePath(args[1])

`%||%` <- function(a, b) if (is.null(a) || length(a) == 0 || is.na(a[1])) b else a
q <- function(db, sql) DBI::dbGetQuery(db, sql)
trim <- function(x) gsub("\\s+", " ", trimws(ifelse(is.na(x), "", x)))

# code id -> "Parent / Child" path (labels with whitespace squashed, as the
# converter does)
code_paths <- function(codes) {
  lab <- setNames(trim(codes$label), codes$id); par <- setNames(codes$parent_id, codes$id)
  path <- function(id) if (is.na(par[[as.character(id)]])) lab[[as.character(id)]] else paste(path(par[[as.character(id)]]), "/", lab[[as.character(id)]])
  setNames(vapply(codes$id, path, ""), codes$id)
}

read_project <- function(file) {
  db <- DBI::dbConnect(RSQLite::SQLite(), file, flags = RSQLite::SQLITE_RO)
  on.exit(DBI::dbDisconnect(db))
  src <- q(db, "SELECT id, name, frozen_text, meta_json FROM sources ORDER BY id")
  codes <- q(db, "SELECT id, label, parent_id, color, description, anchor, coding_rule FROM codes")
  cp <- code_paths(codes)
  sname <- setNames(src$name, src$id)
  cods <- q(db, "SELECT source_id, code_id, start, end, memo, paraphrase, generalization FROM codings")
  cods$doc <- sname[as.character(cods$source_id)]; cods$code <- cp[as.character(cods$code_id)]
  ftext <- setNames(src$frozen_text, src$id)
  cods$text <- substr(ftext[as.character(cods$source_id)], cods$start, cods$end)
  memos <- q(db, "SELECT kind, text_, source_id, code_id, start, end FROM memos")
  memos$doc <- ifelse(is.na(memos$source_id), "", sname[as.character(memos$source_id)])
  memos$code <- ifelse(is.na(memos$code_id), "", cp[as.character(memos$code_id)])
  vars <- lapply(src$meta_json, function(j) unlist(jsonlite::fromJSON(j)$variables))
  # cases (jellyqda >= 0.10): name, description, variables, members as
  # "doc" (whole document) or "doc | marked text" (passage)
  cases <- if ("cases" %in% DBI::dbListTables(db)) q(db, "SELECT id, name, description, meta_json FROM cases") else data.frame(id = integer(), name = character(), description = character(), meta_json = character())
  mem <- if ("case_members" %in% DBI::dbListTables(db)) q(db, "SELECT case_id, source_id, start, end FROM case_members") else data.frame(case_id = integer(), source_id = integer(), start = integer(), end = integer())
  cases$vars <- vapply(cases$meta_json, function(j) { v <- unlist(jsonlite::fromJSON(j)$variables); if (length(v)) paste(sort(paste0(names(v), "=", v)), collapse = ", ") else "" }, "")
  cases$members <- vapply(cases$id, function(i) {
    m <- mem[mem$case_id == i, , drop = FALSE]
    paste(sort(ifelse(is.na(m$start), sname[as.character(m$source_id)],
                      paste(sname[as.character(m$source_id)], substr(ftext[as.character(m$source_id)], m$start, m$end), sep = " | "))), collapse = " ; ")
  }, "")
  names(vars) <- src$name
  list(src = src, codes = codes, cp = cp, cods = cods, memos = memos, vars = vars, cases = cases)
}

key_cod <- function(d) paste(d$doc, d$code, d$start, d$end, sep = " | ")
key_memo <- function(d) paste(d$kind, d$doc, d$code, ifelse(is.na(d$start), "", d$start), ifelse(is.na(d$end), "", d$end), trim(d$text_), sep = " | ")
contains_all <- function(hay, needles) all(vapply(needles[nzchar(needles)], function(n) grepl(n, hay, fixed = TRUE), TRUE))

# What QualCoder 4.x drops on its REFI-QDA import/export (checked in its
# exported project.qde, not a converter issue):
qualcoder_losses <- c(
  "codes: colours" = "QualCoder maps colours to its own palette",
  "memos: document/code/project memos present" = "QualCoder keeps one memo per document, code and project: code memos come back inside the code description, several project memos as one (their content is checked by 'memos: content arrived')",
  "memos: same number per kind" = "see document/code/project memos",
  "cases: members (documents and passages with the same text)" = "QualCoder exports text documents of a case without <SourceRef> (only files with positions 0..0, i.e. pictures/audio) and case passages not at all"
)
KNOWN_LOSSES <- list(qualcoder = qualcoder_losses, qualcoder_maxqda_endings = qualcoder_losses)
# QualCoder -> jellyqda (content created in QualCoder, checked at the end)
KNOWN_LOSSES$qualcoder_native <- c("case: whole document carried over" = "QualCoder does not export which text documents belong to a case",
  "2nd annotation of a document -> passage memo at the same text" = "QualCoder links only the first annotation of each document")

results <- list()
add <- function(variant, check, ok, detail = "") {
  loss <- KNOWN_LOSSES[[variant]][check]
  result <- if (ok) "PASS" else if (!is.null(loss) && !is.na(loss)) "LOSS" else "FAIL"
  if (result == "LOSS") detail <- paste0(loss, if (nzchar(detail)) paste0(" (", substr(detail, 1, 200), ")") else "")
  results[[length(results) + 1]] <<- data.frame(variant = variant, check = check, result = result, detail = detail)
}

# Step 0: did jellyqda itself import every input file, without keeping a
# byte order mark? (frozen.tsv from make_project.R)
frozen <- read.delim(file.path(wd, "frozen.tsv"), stringsAsFactors = FALSE)
not_ok <- frozen$name[frozen$import != "ok"]
add("jellyqda import", "all input files imported", !length(not_ok),
    paste(sprintf("%s: %s", not_ok, frozen$import[frozen$import != "ok"]), collapse = "; "))
bom <- frozen$name[frozen$first %in% "U+FEFF"]
add("jellyqda import", "no byte order mark in frozen texts", !length(bom), paste(bom, collapse = ", "))

O <- read_project(file.path(wd, "original.jellyqda"))

for (f in sort(list.files(file.path(wd, "converted"), "\\.jellyqda$", full.names = TRUE))) {
  v <- sub("\\.jellyqda$", "", basename(f))
  if (v == "qualcoder_native") next     # own checks below: QualCoder -> jellyqda
  work <- tempfile(fileext = ".jellyqda"); file.copy(f, work)

  # 0. jellyqda opens the file and its API works on it
  opened <- tryCatch({ suppressMessages(qda_open(work)); n <- nrow(qda_codings()); qda_close(); n }, error = function(e) conditionMessage(e))
  add(v, "qda_open + qda_codings()", is.numeric(opened) && opened == nrow(O$cods),
      if (is.numeric(opened)) sprintf("%d codings via API", opened) else opened)
  C <- read_project(f)

  # 1. documents: same names, same frozen text (character for character)
  same_names <- setequal(O$src$name, C$src$name)
  add(v, "documents: names", same_names, paste(setdiff(O$src$name, C$src$name), collapse = ", "))
  bad <- O$src$name[!((O$src$frozen_text == C$src$frozen_text[match(O$src$name, C$src$name)]) %in% TRUE)]
  diffs <- vapply(bad, function(n) {
    a <- O$src$frozen_text[O$src$name == n]; b <- C$src$frozen_text[C$src$name == n]
    if (!length(b)) return(paste(n, "missing"))
    ca <- utf8ToInt(a); cb <- utf8ToInt(b); k <- which(ca[seq_len(min(length(ca), length(cb)))] != cb[seq_len(min(length(ca), length(cb)))])[1]
    sprintf("%s: %d vs %d chars, first difference at %s (U+%04X vs U+%04X)", n, length(ca), length(cb),
            if (is.na(k)) "end" else k, if (is.na(k)) 0L else ca[k], if (is.na(k)) 0L else cb[k])
  }, "")
  add(v, "documents: frozen text identical", !length(bad), paste(diffs, collapse = "; "))

  # 2. code tree: same paths, colours, guideline in the description
  add(v, "codes: same tree", setequal(O$cp, C$cp), paste(c(setdiff(O$cp, C$cp), setdiff(C$cp, O$cp)), collapse = ", "))
  col_bad <- O$cp[!((toupper(O$codes$color) == toupper(C$codes$color[match(O$cp, C$cp)])) %in% TRUE)]
  add(v, "codes: colours", !length(col_bad), paste(col_bad, collapse = ", "))
  guide_bad <- O$cp[!vapply(seq_len(nrow(O$codes)), function(i) {
    cd <- C$codes$description[match(O$cp[i], C$cp)]
    !is.na(cd) && contains_all(cd, trim(c(O$codes$description[i], O$codes$anchor[i], O$codes$coding_rule[i])))
  }, TRUE)]
  add(v, "codes: definition/anchor/rule kept in description", !length(guide_bad), paste(guide_bad, collapse = ", "))

  # 3. codings: same (document, code, start, end) – the core of the round trip
  ko <- key_cod(O$cods); kc <- key_cod(C$cods)
  miss <- setdiff(ko, kc); extra <- setdiff(kc, ko)
  add(v, "codings: same positions", !length(miss) && !length(extra) && length(ko) == length(kc),
      sprintf("%d original, %d converted, %d missing, %d extra%s", length(ko), length(kc), length(miss), length(extra),
              if (length(miss)) paste0("; e.g. missing: ", miss[1], if (length(extra)) paste0(" / extra: ", extra[1]) else "") else ""))
  # same positions are not enough: the marked text must be the same too
  # (a text that lost a leading character keeps the numbers but shifts the content)
  to <- paste(O$cods$doc, O$cods$code, O$cods$text, sep = " | "); tc <- paste(C$cods$doc, C$cods$code, C$cods$text, sep = " | ")
  tmiss <- setdiff(to, tc)
  add(v, "codings: same marked text", !length(tmiss) && length(to) == length(tc),
      if (length(tmiss)) sprintf("%d differ, e.g. %s", length(tmiss), substr(tmiss[1], 1, 120)) else "")
  memo_bad <- which(!vapply(seq_len(nrow(O$cods)), function(i) {
    j <- match(ko[i], kc); !is.na(j) && contains_all(C$cods$memo[j], trim(c(O$cods$memo[i], O$cods$paraphrase[i], O$cods$generalization[i])))
  }, TRUE))
  add(v, "codings: comment/paraphrase/generalisation kept", !length(memo_bad), if (length(memo_bad)) ko[memo_bad[1]] else "")

  # 4. memos: every original memo exists with the same kind, attachment, text
  # passage memos: same document and position; the text may carry the
  # title in front ("Title: text"), as other programs merge both
  pas_o <- O$memos[O$memos$kind == "passage", ]; pas_c <- C$memos[C$memos$kind == "passage", ]
  pas_bad <- which(!vapply(seq_len(nrow(pas_o)), function(i) any(
    pas_c$doc == pas_o$doc[i] & pas_c$start %in% pas_o$start[i] & pas_c$end %in% pas_o$end[i] &
      vapply(pas_c$text_, function(t) grepl(trim(pas_o$text_[i]), trim(t), fixed = TRUE), TRUE)), TRUE))
  add(v, "memos: passage memos at the same place", !length(pas_bad),
      paste(key_memo(pas_o[pas_bad, ]), collapse = "; "))
  rest <- O$memos$kind != "passage"
  mo <- key_memo(O$memos[rest, ]); mc <- key_memo(C$memos)
  add(v, "memos: document/code/project memos present", all(mo %in% mc), paste(setdiff(mo, mc), collapse = "; "))
  # the content arrived somewhere sensible, even if merged: a memo of the
  # same kind and attachment contains the text, or -- programs with one memo
  # field per code (QualCoder) -- the code's description does
  cdesc <- setNames(C$codes$description, C$cp[as.character(C$codes$id)])
  arrived <- vapply(which(rest), function(i) {
    m <- O$memos[i, ]; tx <- trim(m$text_)
    same <- C$memos$kind == m$kind & C$memos$doc == m$doc & C$memos$code == m$code
    any(vapply(C$memos$text_[same], function(t) grepl(tx, trim(t), fixed = TRUE), TRUE)) ||
      (m$kind == "code" && grepl(tx, trim(cdesc[m$code] %||% ""), fixed = TRUE))
  }, TRUE)
  add(v, "memos: content arrived (possibly merged)", all(arrived), paste(key_memo(O$memos[which(rest)[!arrived], ]), collapse = "; "))
  # per kind the same number of memos; "project" may have one more (the
  # export's project description)
  no <- table(factor(O$memos$kind, c("project", "document", "code", "passage")))
  nc <- table(factor(C$memos$kind, c("project", "document", "code", "passage")))
  okn <- all(nc[-1] == no[-1]) && nc[["project"]] - no[["project"]] %in% 0:1
  add(v, "memos: same number per kind", okn, paste(sprintf("%s %d→%d", names(no), no, nc), collapse = ", "))

  # 5. variables: every original document variable kept (cases add more)
  var_bad <- unlist(lapply(names(O$vars), function(n) {
    o <- O$vars[[n]]; c <- C$vars[[n]]
    k <- names(o)[is.null(c) | is.na(c[names(o)]) | c[names(o)] != o]
    if (length(k)) paste0(n, ": ", paste(k, collapse = ","))
  }))
  add(v, "variables: document variables kept", !length(var_bad), paste(var_bad, collapse = "; "))
  # 6. cases: real jellyqda cases with description, variables and members
  ck <- function(d) paste(d$name, trim(d$description), d$vars, sep = " | ")
  add(v, "cases: names, descriptions, variables", setequal(ck(O$cases), ck(C$cases)),
      paste(c(setdiff(ck(O$cases), ck(C$cases)), setdiff(ck(C$cases), ck(O$cases))), collapse = "; "))
  mk <- function(d) paste(d$name, d$members, sep = " :: ")
  add(v, "cases: members (documents and passages with the same text)", setequal(mk(O$cases), mk(C$cases)),
      paste(setdiff(mk(O$cases), mk(C$cases)), collapse = "; "))
}

# QualCoder -> jellyqda: content created in QualCoder (qualcoder_roundtrip.py
# step 4) must arrive -- or, where QualCoder does not export it, the
# converter must say so (converted/qualcoder_native.json = its warnings)
nf <- file.path(wd, "converted", "qualcoder_native.jellyqda")
ef <- file.path(wd, "variants", "qualcoder_native_expect.json")
if (file.exists(nf) && file.exists(ef)) {
  v <- "qualcoder_native"; E <- jsonlite::fromJSON(ef)
  N <- read_project(nf)
  warns <- jsonlite::fromJSON(file.path(wd, "converted", "qualcoder_native.json"))$notes
  has <- function(kind, text, doc = NULL, code = NULL) {
    m <- N$memos[N$memos$kind == kind, , drop = FALSE]
    if (!is.null(doc)) m <- m[m$doc == doc, , drop = FALSE]
    if (!is.null(code)) m <- m[m$code == code, , drop = FALSE]
    any(grepl(text, m$text_, fixed = TRUE))
  }
  add(v, "file memo -> document memo", has("document", E$file_memo$text, doc = E$file_memo$doc))
  cdesc <- N$codes$description[N$cp[as.character(N$codes$id)] == E$code_memo$code]
  add(v, "code memo -> code description", any(grepl(E$code_memo$text, cdesc, fixed = TRUE)))
  add(v, "project memo -> project memo", has("project", E$project_memo$text))
  add(v, "journal entry -> project memo", has("project", E$journal$text))
  a <- E$annotation; pm <- N$memos[N$memos$kind == "passage" & N$memos$doc == a$doc, , drop = FALSE]
  ftxt <- N$src$frozen_text[N$src$name == a$doc]
  ok_ann <- any(vapply(seq_len(nrow(pm)), function(i)
    grepl(a$text, pm$text_[i], fixed = TRUE) && identical(substr(ftxt, pm$start[i], pm$end[i]), a$excerpt), TRUE))
  add(v, "annotation -> passage memo at the same text", ok_ann)
  # QualCoder links only the first annotation of a document (<NoteRef> loop
  # with break); the second must at least keep its text and position
  b <- E$annotation2
  add(v, "2nd annotation of a document -> text kept", any(grepl(b$text, N$memos$text_, fixed = TRUE)))
  add(v, "2nd annotation of a document -> passage memo at the same text",
      any(N$memos$kind == "passage" & vapply(N$memos$text_, function(t) grepl(b$text, t, fixed = TRUE), TRUE)),
      "QualCoder exports it without a link to its document")
  add(v, "2nd annotation: converter reports it", any(grepl("QualCoder", warns, fixed = TRUE) & grepl("1 ", warns, fixed = TRUE)))
  # cases: the case itself arrives (name + memo); its documents don't, as
  # QualCoder does not export them -- the converter must say so by name
  nc <- N$cases[N$cases$name == E$case$name, , drop = FALSE]
  add(v, "case: created with its memo", nrow(nc) == 1 && grepl(E$case$memo, nc$description, fixed = TRUE))
  add(v, "case: missing documents reported by name", any(grepl(E$case$name, warns, fixed = TRUE) & grepl("QualCoder", paste(warns, collapse = " "), fixed = TRUE)))
  add(v, "case: whole document carried over", nrow(nc) == 1 && grepl(E$case$doc, nc$members, fixed = TRUE),
      "QualCoder writes <SourceRef> only for files with positions 0..0 (pictures, audio)")
}

R <- do.call(rbind, results)
write.table(R, file.path(wd, "report.tsv"), sep = "\t", row.names = FALSE, quote = FALSE)
for (v in unique(R$variant)) {
  r <- R[R$variant == v, ]
  cat(sprintf("\n%-26s %d/%d passed%s\n", v, sum(r$result == "PASS"), nrow(r),
              if (any(r$result == "LOSS")) sprintf(", %d known loss(es) of the other program", sum(r$result == "LOSS")) else ""))
  for (i in which(r$result != "PASS")) cat(sprintf("   %s %s\n        %s\n", r$result[i], r$check[i], substr(r$detail[i], 1, 400)))
}
quit(status = if (any(R$result == "FAIL")) 1 else 0)
