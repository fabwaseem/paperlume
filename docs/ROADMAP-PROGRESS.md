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

## 2026-12-12 — Feature 3: Version history per design

The Designs panel has a Version history section for the design being
edited: save a snapshot with a name, restore one, rename one, delete one
(with an undo in the toast). A snapshot is the whole design as it was,
kept under its own IndexedDB key so it never touches the keystroke save
path. Restoring first saves the current state as an automatic snapshot,
and the restore itself is an undo step, so going back never loses anything.

- New `src/lib/versions.ts`: `DesignVersion` records, IndexedDB reads and
  writes under `versions:<designId>`, a `useVersions` store for the panel,
  and a pure `pruneVersions` rule: at most 20 versions per design,
  automatic snapshots pruned first, newest kept.
- New `src/components/studio/VersionHistory.tsx`: the section, with an
  inline name composer, inline rename, and restore/rename/delete buttons.
- `src/components/studio/panels/DesignsPanel.tsx`: the section sits under
  the storage meter. Its `ago` helper moved to a new `src/lib/time.ts`
  so the history can use it too.
- `src/components/studio/panels/TemplatesPanel.tsx`: switching templates
  saves an automatic "Before <name>" snapshot first; a failed snapshot
  never blocks the switch.
- New `tests/versions.spec.ts` (4 tests): the prune rule directly, and
  save/restore, template-switch safety snapshots, and rename/delete
  through the real UI.

Verification: `pnpm build` clean, `pnpm lint` clean, all 8 Playwright
tests pass in 30 s (`pnpm test`).

Commit: (see below)

## 2026-12-12 — Feature 2: Ask the browser for persistent storage, show how much is used

The Designs panel now shows a storage meter: how much space the library
takes against the origin's quota, and whether the browser promises to keep
it. When it is not persistent yet, a "Keep designs" button asks with
`navigator.storage.persist()`; the panel also asks once quietly after the
library loads, since browsers grant persistence on their own terms and a
"no" costs nothing.

- New `src/lib/persistence.ts`: `getStorageInfo()` (estimate + persisted),
  `requestPersistence()`, and a `formatBytes` helper.
- New `src/components/studio/StorageMeter.tsx`: the meter itself, with a
  progress bar, usage text, and the persistent state or the ask button. It
  re-reads shortly after designs change, so a save shows up without a
  reload. Returns nothing when the Storage API is missing.
- `src/components/studio/panels/DesignsPanel.tsx`: the meter sits between
  the action buttons and the search, where the library lives.
- New `tests/persistence.spec.ts`: the meter shows non-zero usage after a
  save, and the ask ends in either the persistent message or the declined
  toast, whichever the browser decides.
- `playwright.config.ts`: the test server now runs the Next binary
  directly instead of through npx/pnpm, so Playwright can kill it on
  teardown (the wrapper chain survived and every run hung to the timeout),
  and it never reuses an existing server, since a stale one serves the
  previous build after a rebuild and the page never hydrates.

Verification: `pnpm build` clean, `pnpm lint` clean, all 4 Playwright
tests pass in 23 s (`pnpm test`), and the runner exits on its own with the
port free afterwards.

Commit: 7674e81
