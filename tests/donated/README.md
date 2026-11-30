# Donated test files

Real REFI-QDA exports (`.qdpx`) from QDA software we can't test ourselves –
MAXQDA, ATLAS.ti, NVivo and others. People code the **fictional** interviews of
the test kit ([`testkit/`](../../testkit/)) along its checklist, export them and
send them in (e-mail or the [donation form](../../.github/ISSUE_TEMPLATE/donate.yml)).
Every file here is converted automatically on every change
(`check.js`, workflow `roundtrip`, job `donated`).

**Licence:** all files in this folder are published under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain),
with the explicit consent of the person who sent them. Without that consent
a file does not go in here.

## Adding a donated file

1. Check the consent sentence (CC0) in the e-mail or the ticked box in the issue.
2. **Look inside the file before committing it** – it is a ZIP: `project.qde`
   must not contain a real name (attributes like `creatingUser`, the `<User>`
   list) or a personal path (`C:\Users\…`, `/home/…`). If it does, ask the
   person for a new export with a pseudonym – don't edit the file yourself,
   the test should see exactly what the software wrote.
3. Name it `<software>-<version>-<kit language>.qdpx`, e.g.
   `maxqda-24.5-de.qdpx`, and add a `.json` with the same name:

   ```json
   {
     "software": "MAXQDA",
     "version": "24.5",
     "os": "Windows 11",
     "kit": "de",
     "donor": "Name as they want to be thanked, or \"anonymous\"",
     "received": "2026-12-01",
     "license": "CC0-1.0",
     "expect": { "documents": 3, "codes": 10, "codings": 10, "memos": 3, "variables": 2 }
   }
   ```

   `expect`: `documents` must match exactly, the other numbers are minimums.
   Only list what the person actually did (the checklist says what they did
   or didn't manage).
4. Run the check:

   ```bash
   python3 build.py && node tests/donated/check.js
   ```

   A failure is good news: it found something the converter gets wrong.
   Fix the converter (or note it as a known limit), not the file.
5. Add the person to the thank-you list in the [README](../../README.md#thank-you)
   and update "What is tested" there.
