/**
 * xml/parse-xml.js – parse an XML string into a DOM document.
 *
 * A leading UTF-8 byte order mark is removed first; DOMParser does not
 * throw on broken XML but returns a <parsererror> document, which is turned
 * into a user error here.
 *
 * @param {string} s
 * @returns {Document}
 */
function parseXml(s) {
  const d = new DOMParser().parseFromString(s.replace(/^/, ""), "application/xml");
  if (d.getElementsByTagName("parsererror").length) throw fail(TX.w.xml);
  return d;
}
