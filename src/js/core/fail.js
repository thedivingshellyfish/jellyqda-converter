/**
 * core/fail.js – create an error meant for the user.
 *
 * Errors created here carry `user = true`. ui/handle-file.js shows their
 * message as is; any other error is shown with an "Unexpected error" prefix.
 * Use it with `throw fail(TX.w.something)`.
 *
 * @param {string} msg  translated message (normally from TX.w)
 * @returns {Error}
 */
function fail(msg) {
  const e = new Error(msg);
  e.user = true;
  return e;
}
