/**
 * refi/read-text-source.js – read one text document and its selections.
 *
 * Used for <TextSource>, the text <Representation> of a <PDFSource> and
 * <Transcript>s of audio/video. `el` holds the text and the selections,
 * `outer` the description, memos and variables (for a TextSource both are
 * the same element).
 *
 * Only <PlainTextSelection>s are converted (see the note on transcripts
 * below). Selection positions are kept as in the file (REFI-QDA: code points,
 * 0-based, end exclusive); text/convert-text.js translates them later.
 *
 * @param {object} ctx  shared reader state: { zip, notes, varByGuid,
 *                      sources, srcByGuid } – `sources`/`srcByGuid` are
 *                      appended to
 * @param {Element} el
 * @param {string} name     document name shown to the user
 * @param {string|null} guid
 * @param {"txt"|"pdf"} format
 * @param {Element} outer
 */
async function readTextSource(ctx, el, name, guid, format, outer) {
  let text = null;
  if (attr(el, "plainTextPath")) text = await readInternalFile(ctx.zip, attr(el, "plainTextPath"), name, ctx.notes);
  if (text == null && kid(el, "PlainTextContent")) text = kid(el, "PlainTextContent").textContent;
  if (text == null) { ctx.notes.push(TX.w.notext(name)); return; }
  if (text.charCodeAt(0) === 0xfeff) { text = text.slice(1); ctx.notes.push(TX.w.bom); }

  // Codings in audio/video transcripts are <TranscriptSelection>s that point
  // to time sync points instead of character positions – not converted yet,
  // but reported instead of being dropped silently.
  const transSel = kids(el, "TranscriptSelection").length;
  if (transSel) ctx.notes.push(TX.w.transel(name, transSel));

  const sels = kids(el, "PlainTextSelection").map((s) => ({
    guid: attr(s, "guid"),                // target of a case's <SelectionRef>
    s: +attr(s, "startPosition"),
    e: +attr(s, "endPosition"),
    name: attr(s, "name") || "",          // MAXQDA stores the marked text here
    comment: txt(kid(s, "Description")),
    created: attr(s, "creationDateTime"),
    codes: kids(s, "Coding").map((c) => attr(kid(c, "CodeRef"), "targetGUID")),
    notes: noteRefs(s)
  }));

  const src = {
    guid, name, format, text, sels,
    desc: txt(kid(outer, "Description")),
    notes: noteRefs(outer),
    vars: readVariableValues(outer, ctx.varByGuid)
  };
  ctx.sources.push(src);
  if (guid) ctx.srcByGuid.set(guid, src);
}
