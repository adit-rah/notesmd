# notesmd

A minimal interactive markdown viewer / notepad. Renders like GitHub, with a
collapsible file-tree sidebar and a view/edit toggle with auto-save.

## Run from source

```bash
npm install
npm run dev            # launches the app in dev mode
```

Notes live in `~/Notes` (created automatically on first launch).

## Open from the command line

Build once, then link the `notesmd` command:

```bash
npm run build
npm link               # adds a global `notesmd` command (npm unlink to remove)

notesmd                # open the app on ~/Notes
notesmd ideas.md       # open ~/Notes/ideas.md (bare names live in ~/Notes)
notesmd ./draft.md     # relative paths resolve against the current directory
```

A file that doesn't exist yet opens empty and is **created on first auto-save**.

## Build a distributable binary

```bash
npm run dist:mac       # release/notesmd-*.dmg + .app   (macOS)
npm run dist:linux     # release/notesmd-*.AppImage     (Linux)
npm run dist:win       # release/notesmd Setup *.exe     (Windows)
```

Open the `.dmg`/`.app` (or AppImage / installer) to run without a terminal.

## Publishing a release (for distribution)

Releases are built and published automatically by GitHub Actions
(`.github/workflows/release.yml`) for macOS (Intel + Apple Silicon), Windows,
and Linux. To cut one:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The workflow attaches the installers to a GitHub Release for that tag. No
secrets to configure — it uses the built-in `GITHUB_TOKEN`.

### Note for people installing a release

These builds are **unsigned**, so the OS shows a warning the first time:

- **macOS:** right-click the app → **Open** → **Open** (only needed once). If it
  says the app is "damaged", run `xattr -dr com.apple.quarantine /Applications/notesmd.app`.
- **Windows:** on the SmartScreen prompt, click **More info → Run anyway**.

## Usage

- **Sidebar** — toggle with `☰`; collapsed by default. Click a `.md` file to open it.
- **Edit** — click `Edit` in the top bar; changes auto-save (~0.8s debounce). Click `View` to render.
