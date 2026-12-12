# Paperlume roadmap progress

Stage 1 ("Solid ground", v0.4) work, one entry per feature as it lands. Each
entry names the change, the files, how it was verified, and the pushed commit.

## 2026-12-12 — Feature 1: Move storage from localStorage to IndexedDB/OPFS

Designs now live in IndexedDB (database `paperlume`, store `kv`) instead of
localStorage, so the 5 MB cap no longer fills up after a few photos.

- New `src/lib/db.ts`: a small promise wrapper around the native IndexedDB
  API, no dependency. One object store, string keys, shared database handle.
- New `src/lib/storage.ts`: the zustand persist storage. Reads IndexedDB
  first; when there is no copy there, it moves an old localStorage save into
  IndexedDB once and deletes the localStorage key. Writes are debounced
  250 ms so typing never blocks on a multi-megabyte write, and flushed when
  the tab hides or closes. When IndexedDB is missing it falls back to the
  old localStorage behaviour instead of losing the save. A read right after
  a write sees the newest value, never a stale one.
- `src/lib/store.ts`: persist now uses the new storage, version bumped 2 to
  3 (the existing migrate still normalises older saves). Nothing else in
  the store changed.
- `public/sw.js`: the header comment now says IndexedDB, not localStorage.
- Playwright is now a dev dependency, with `playwright.config.ts` (tests run
  against the production build on port 3100) and a `test` script in
  package.json. The config blocks service workers in tests: the app's worker
  reloads the page when it takes control, which raced every evaluate.
- New `tests/storage.spec.ts`: a v2 localStorage save migrates into
  IndexedDB and the localStorage key disappears; a rename persists across a
  reload; a design carrying a ~2.5 MB photo (about twenty phone photos)
  survives a restart intact.

Verification: `pnpm build` clean, `pnpm lint` clean, all 3 Playwright tests
pass in a real Chromium (`pnpm test tests/storage.spec.ts`). Test runs
taught two things worth keeping: the store only writes on a change, so a
fresh load has nothing on disk until the first edit; and the service worker
must stay out of tests.

Commit: fceefbb
