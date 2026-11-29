/**
 * refi/read-sources.js – read all documents under <Sources>.
 *
 * What happens per source type:
 *   TextSource           -> text document
 *   PDFSource            -> its plain text <Representation>; codings on the
 *                           PDF layout (coordinates) are dropped with a note
 *   PictureSource        -> skipped with a note (jellyqda is text only)
 *   AudioSource/Video…   -> each <Transcript> becomes a document; without a
 *                           transcript the source is skipped with a note
 *
 * @param {Element} root
 * @param {object} ctx  see refi/read-text-source.js
 */
async function readSources(root, ctx) {
  for (const s of Array.from(kid(root, "Sources")?.children || [])) {
    const name = attr(s, "name") || TX.noname, guid = attr(s, "guid");

    if (s.localName === "TextSource") {
      await readTextSource(ctx, s, name, guid, "txt", s);

    } else if (s.localName === "PDFSource") {
      const rep = kid(s, "Representation");
      const pdfSel = kids(s, "PDFSelection").length;
      if (pdfSel) ctx.notes.push(TX.w.pdfsel(name, pdfSel));
      if (rep) await readTextSource(ctx, rep, name, guid, "pdf", s);
      else ctx.notes.push(TX.w.notext(name));

    } else if (s.localName === "PictureSource") {
      ctx.notes.push(TX.w.pic(name));

    } else if (s.localName === "AudioSource" || s.localName === "VideoSource") {
      const tr = kids(s, "Transcript");
      if (!tr.length) ctx.notes.push(TX.w.media(name));
      // One transcript keeps the source GUID (so cases/sets still match);
      // several transcripts get their own GUIDs and a name suffix.
      for (const t of tr) {
        const tname = name + (tr.length > 1 ? " – " + (attr(t, "name") || "") : "");
        await readTextSource(ctx, t, tname, tr.length === 1 ? guid : attr(t, "guid"), "txt", s);
      }
    }
  }
}
