# notesmd — End-to-End Ledger

Minimal interactive markdown viewer / notepad. GitHub-styled rendering,
collapsible file-tree sidebar, view/edit toggle with auto-save. Opens from the
default `~/Notes` folder or the CLI (`notesmd <file.md>`).

App name: **notesmd** (lowercase). Default notes folder stays `~/Notes`.

## Status: SHIPPED (v1, 2026-06-19)

| Artifact | Location |
| -------- | -------- |
| macOS DMG | `release/notesmd-1.0.0-arm64.dmg` (Apple Silicon), `release/notesmd-1.0.0.dmg` (Intel) |
| macOS app | `release/mac-arm64/notesmd.app` |
| CLI command | `notesmd` (via `npm run build && npm link`) |
| Linux / Windows | `npm run dist:linux` / `npm run dist:win` (configured; built in CI on tag) |

## Stack

Electron 34 · electron-vite 3 · electron-builder 25 · React 19 + TypeScript ·
marked 15 + marked-highlight + highlight.js + DOMPurify · github-markdown-css.

## Success criteria — verification

1. ✅ App opens on `~/Notes`, sidebar collapsed by default — `sidebarOpen` defaults `false` (`App.tsx`); `ensureNotesDir()` creates `~/Notes`.
2. ✅ `notesmd <file.md>` opens the file; missing files created on first save — CLI shim spawns app with raw arg; `resolveNotePath` maps bare names → `~/Notes`; `writeFile` mkdir's + creates. Verified launch + path-resolution + fs round-trip tests.
3. ✅ GitHub-styled rendering (headings, GFM tables, task lists, highlighted code) — markdown-pipeline test asserts all against `welcome.md`; github-markdown-css applied via `.markdown-body`.
4. ✅ Edit → auto-save to disk — debounced (~0.8s) `notes:write` IPC → `writeFile` (round-trip verified). *UI gesture not visually confirmed (no screen-recording in build env); wiring verified in code + fs layer.*
5. ✅ Sidebar shows recursive `~/Notes` tree, click opens — `getTree` test: directories-first ordering, `.md`-only, hidden/`.txt` excluded, nested files found.
6. ✅ Cross-platform binary produced; macOS build smoke-tested — packaged `.app` launches cleanly with a file arg, zero errors.

### Verification methods used
- `electron .` and packaged `.app` boot cleanly with a file arg (8 / 4 procs, empty error logs).
- Transpiled `notes.ts` unit checks: path resolution, write/read round-trip, tree filtering — all pass.
- `marked` pipeline assertions on `welcome.md`: h1, table, checked/unchecked tasks, `hljs` code, blockquote — all pass.
- CLI shim returns detached (exit 0) and spawns the app.

## Refinements (post-v1, 2026-06-19)

- **GitHub-faithful chrome** — restyled top bar / sidebar / buttons with Primer color tokens; markdown body matches GitHub light/dark; code blocks use highlight.js `github` / `github-dark` themes auto-switched via `@import ... (prefers-color-scheme)`. Verified by offscreen `capturePage()` screenshots (view, sidebar, edit).
- **Full-bleed content** — markdown fills the entire window width with no side gutters or centered max-width card. Content has internal readability padding (`24px 32px 48px`, matched between view and edit so text doesn't shift on toggle) — like a doc with margins inside, not a gutter around it.
- **Window-size-driven zoom** — `applyZoom()` sets `zoomFactor = clamp(width / 740, 0.6, 1.15)` on load and on resize, so a narrower window reads more zoomed out. (Replaces the earlier fixed zoom + Cmd+/- model.)
- **Default window** — thin and docked to the right edge (`width = 34%` of screen, `height = 94%`, right-aligned).
- **GitHub-style interactivity (view mode)** — task-list checkboxes are clickable; toggling one rewrites the underlying `- [ ]`/`- [x]` source marker (`toggleTask` in `markdown.ts`, matched by checkbox order) and persists via the existing debounced auto-save. Code blocks get a hover-revealed **Copy** button (→ "Copied!") that copies via `navigator.clipboard`. Interactivity is **baked into the rendered HTML string** in `renderMarkdown` (checkboxes enabled, `<button data-copy>` injected) and handled via **event delegation** on the `.viewer` container — *not* by mutating the DOM after render. Mutating a `dangerouslySetInnerHTML` subtree imperatively is wiped whenever React re-applies the innerHTML on a later re-render (e.g. an auto-save status change), which silently breaks every interaction after the first; the string-bake + delegation approach survives re-renders.

## Key decisions

- **textarea, not CodeMirror** for edit mode — minimalism; preview shows formatted output.
- **No "New note" button** — creation via CLI / first auto-save covers it.
- **github-markdown-css auto theme** → free system light/dark; app chrome mirrors it via `prefers-color-scheme`.
- **DOMPurify** sanitizes rendered HTML.
- **No `"type": "module"`** in package.json → electron-vite emits CJS main/preload (`__dirname` available).
- **CSP** locked in `index.html` (`default-src 'self'`, inline styles allowed for github-markdown-css).

## Ship / rollback

- **Install (GUI):** open `release/notesmd-1.0.0-arm64.dmg`, drag to Applications, double-click.
- **Install (CLI):** `npm run build && npm link` → global `notesmd` command.
- **Rollback:** `npm unlink` and delete the app bundle. The app never deletes user files; `~/Notes` is untouched.

## Deferred / known limitations

- UI gestures (sidebar collapse animation, live edit auto-save) verified by code + fs layer, not by a visual screenshot (no screen-recording permission in this environment). Double-click the app to confirm visually.
- The `notesmd` CLI launches via the local `out/` build (`electron .`); it does not yet point at an installed `/Applications/notesmd.app`.
- Renderer bundle is ~2.2 MB (highlight.js bundles all languages) — could be slimmed by importing only needed languages.
- Deferred features: CodeMirror editor, search, multi-tab, rename/delete in sidebar, theme toggle, image paste, sync. Code highlighting uses the GitHub *light* theme in both color schemes.
