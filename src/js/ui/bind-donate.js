/**
 * ui/bind-donate.js – set the links of the data donation box (#donate).
 *
 * Test kit and GitHub form come from TX (donKitHref, donGhHref). The e-mail
 * address is put together here and not written into the page, so simple
 * address harvesters miss it; the mailto link carries a prepared subject and
 * body (software, version, checklist, name for the thank-you list, CC0 OK).
 * Called once from init().
 */
function bindDonate() {
  $("donkit").href = TX.donKitHref;
  $("dongh").href = TX.donGhHref;
  const addr = ["jellyqda", "systemli.org"].join("@");
  $("donmail").href = "mailto:" + addr + "?subject=" + encodeURIComponent(TX.donMailSubj) +
    "&body=" + encodeURIComponent(TX.donMailBody);
}
