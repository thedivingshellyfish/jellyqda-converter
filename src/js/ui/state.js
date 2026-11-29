/**
 * ui/state.js – mutable UI state shared by the ui/* functions.
 *
 * STATE.result     last conversion { M, bytes, file } or null
 *                  (set in ui/handle-file.js, read by render/save)
 * STATE.saveLabel  original HTML of the save button, restored after the
 *                  short "Saved ✓" feedback (ui/save-file.js)
 * STORAGE_KEY      localStorage key shared with the jellyqda assistant
 *                  (same origin), so the light/dark choice is shared.
 */
const STATE = { result: null, saveLabel: "" };
const STORAGE_KEY = "jellyqda-assistenz-v1";
