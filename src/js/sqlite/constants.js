/**
 * sqlite/constants.js – fixed parameters of the generated database file.
 *
 * PAGE_SIZE: 4096 bytes, no reserved bytes per page (so usable size U = 4096).
 * SQLITE_VERSION: written into the header as "last written by"; any value
 *   works, this one is SQLite 3.45.1.
 * UTF8: shared encoder (database text encoding is UTF-8).
 */
const PAGE_SIZE = 4096;
const SQLITE_VERSION = 3045001;
const UTF8 = new TextEncoder();
