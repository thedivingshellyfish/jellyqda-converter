/**
 * sqlite/schema.js – tables of a .jellyqda file.
 *
 * SCHEMA: the CREATE TABLE statements exactly as jellyqda (R) creates them.
 *   They are stored verbatim in sqlite_master, so keep them in sync with
 *   the jellyqda package. Indexes are not written here – jellyqda adds them
 *   on the first qda_open().
 * COLS: column order of each table = order of values in a record.
 *   The `id` column is INTEGER PRIMARY KEY (alias of the rowid) and is
 *   therefore stored as NULL in the record (see sqlite/sqlite-bytes.js).
 * TABLE_ORDER: order in which tables are written; `sqlite_sequence` (the
 *   AUTOINCREMENT counter table) is registered right after `sources`.
 * AUTOINDEX: the automatic index SQLite needs for a UNIQUE column
 *   (cases.name); written by sqlite/build-index.js. Without it the file
 *   reads fine but the first INSERT fails ("disk image is malformed").
 */
const SCHEMA = {
  sources: "CREATE TABLE sources (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      name TEXT NOT NULL,\n      format TEXT NOT NULL,\n      frozen_text TEXT NOT NULL,\n      meta_json TEXT NOT NULL DEFAULT '{}'\n    )",
  codes: "CREATE TABLE codes (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      label TEXT NOT NULL,\n      parent_id INTEGER REFERENCES codes(id) ON DELETE CASCADE,\n      color TEXT NOT NULL DEFAULT '#E69F00',\n      description TEXT NOT NULL DEFAULT '',\n      anchor TEXT DEFAULT '',\n      coding_rule TEXT DEFAULT ''\n    )",
  codings: "CREATE TABLE codings (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,\n      code_id INTEGER NOT NULL REFERENCES codes(id) ON DELETE CASCADE,\n      start INTEGER NOT NULL,\n      end INTEGER NOT NULL,\n      memo TEXT NOT NULL DEFAULT '',\n      paraphrase TEXT DEFAULT '',\n      generalization TEXT DEFAULT '',\n      CHECK (start >= 1 AND end >= start)\n    )",
  memos: "CREATE TABLE memos (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      text_ TEXT NOT NULL,\n      created_at TEXT NOT NULL,\n      kind TEXT NOT NULL DEFAULT 'project',\n      title TEXT NOT NULL DEFAULT '',\n      source_id INTEGER REFERENCES sources(id) ON DELETE CASCADE,\n      code_id INTEGER REFERENCES codes(id) ON DELETE CASCADE,\n      start INTEGER,\n      end INTEGER,\n      updated_at TEXT\n    )",
  cases: "CREATE TABLE cases (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      name TEXT NOT NULL UNIQUE,\n      description TEXT DEFAULT '',\n      meta_json TEXT DEFAULT '{}'\n    )",
  case_members: "CREATE TABLE case_members (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,\n      source_id INTEGER NOT NULL REFERENCES sources(id) ON DELETE CASCADE,\n      start INTEGER,\n      end INTEGER,\n      CHECK ((start IS NULL AND end IS NULL) OR (start >= 1 AND end >= start))\n    )",
  events: "CREATE TABLE events (\n      id INTEGER PRIMARY KEY AUTOINCREMENT,\n      action TEXT NOT NULL,\n      details TEXT NOT NULL DEFAULT '{}',\n      created_at TEXT NOT NULL\n    )"
};
const AUTOINDEX = { cases: { name: "sqlite_autoindex_cases_1", cols: ["name"] } };
const COLS = {
  sources: ["id", "name", "format", "frozen_text", "meta_json"],
  codes: ["id", "label", "parent_id", "color", "description", "anchor", "coding_rule"],
  codings: ["id", "source_id", "code_id", "start", "end", "memo", "paraphrase", "generalization"],
  memos: ["id", "text_", "created_at", "kind", "title", "source_id", "code_id", "start", "end", "updated_at"],
  events: ["id", "action", "details", "created_at"],
  cases: ["id", "name", "description", "meta_json"],
  case_members: ["id", "case_id", "source_id", "start", "end"]
};
const TABLE_ORDER = [["sources", "srcRows"], ["codes", "codeRows"], ["codings", "codingRows"], ["memos", "memoRows"], ["events", "events"], ["cases", "caseRows"], ["case_members", "caseMemberRows"]];
