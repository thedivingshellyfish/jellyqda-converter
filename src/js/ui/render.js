/**
 * ui/render.js – show the conversion result (step 3) and step 4.
 *
 * Assembles the preview from the *-html.js helpers into #result, fills the
 * file name field and wires the "New sample" button.
 */
function render() {
  const R = STATE.result, M = R.M;
  $("result").innerHTML =
    kpisHtml(M) +
    '<p class="small muted">' + TX.origin + ": <b>" + esc(M.origin || "REFI-QDA") + "</b> · " + esc(R.file) + "</p>" +
    checkHtml(M) +
    (M.codeRows.length ? "<h4>" + TX.tree + "</h4>" + treeHtml(M.codeRows, M.codingRows) : "") +
    docsHtml(M) +
    casesHtml(M) +
    (M.codingRows.length ? "<h4>" + TX.sample + '</h4><p class="small muted" style="margin-top:0">' + TX.sampleD + '</p><div id="smp">' + sampleHtml(M) + '</div><button class="btn small" id="again">' + TX.again + "</button>" : "") +
    notesHtml(M);
  $("fname").value = M.outName;
  $("rcode").textContent = rSnippet(outName());   // step 4 shows the real file name
  $("step3").hidden = false;
  $("step4").hidden = false;
  const again = $("again");
  if (again) again.onclick = () => { $("smp").innerHTML = sampleHtml(M); };
  $("step3").scrollIntoView({ behavior: "smooth", block: "start" });
}
