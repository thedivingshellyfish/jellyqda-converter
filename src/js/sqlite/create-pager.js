/**
 * sqlite/create-pager.js – in-memory list of database pages.
 *
 * SQLite numbers pages from 1; page n is pages[n - 1]. Page 1 exists from
 * the start (it holds the 100-byte file header and the sqlite_master
 * table). Pages are only ever appended, there is no free list.
 *
 * @returns {{pages: Uint8Array[], alloc: () => number}}
 *   alloc() appends an empty page and returns its page number.
 */
function createPager() {
  const pages = [new Uint8Array(PAGE_SIZE)];
  return {
    pages,
    alloc() { pages.push(new Uint8Array(PAGE_SIZE)); return pages.length; }
  };
}
