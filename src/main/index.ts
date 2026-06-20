import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'path'
import {
  ensureNotesDir,
  getTree,
  readFile,
  writeFile,
  resolveNotePath,
  NOTES_DIR
} from './notes'

let mainWindow: BrowserWindow | null = null
let initialFile: string | null = null

/** Extract a note path from process args (ignores electron/flags). */
function fileFromArgv(argv: string[]): string | null {
  const arg = argv.slice(1).find((a) => !a.startsWith('-') && a.toLowerCase().endsWith('.md'))
  return arg ? resolveNotePath(arg) : null
}

function openFile(path: string): void {
  initialFile = path
  if (mainWindow) {
    mainWindow.webContents.send('note:open', path)
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }
}

// Scale content with the window: a narrower window reads more "zoomed out".
function applyZoom(win: BrowserWindow): void {
  const [w] = win.getContentSize()
  const zoom = Math.max(0.6, Math.min(1.15, w / 740))
  win.webContents.setZoomFactor(zoom)
}

function createWindow(): void {
  // Thin window docked to the right edge of the screen.
  const { x: wx, y: wy, width: sw, height: sh } = screen.getPrimaryDisplay().workArea
  const width = Math.round(sw * 0.34)
  const height = Math.round(sh * 0.94)
  const x = wx + sw - width
  const y = wy + Math.round((sh - height) / 2)

  mainWindow = new BrowserWindow({
    x,
    y,
    width,
    height,
    minWidth: 360,
    minHeight: 420,
    title: 'notesmd',
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  mainWindow.webContents.on('did-finish-load', () => mainWindow && applyZoom(mainWindow))
  mainWindow.on('resize', () => mainWindow && applyZoom(mainWindow))

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// Single-instance lock so `notes <file>` focuses the running app instead of spawning a duplicate.
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', (_e, argv) => {
    const path = fileFromArgv(argv)
    if (path) openFile(path)
    else if (mainWindow) mainWindow.focus()
  })

  // macOS: double-click a .md / `open -a notesmd file.md`
  app.on('open-file', (e, path) => {
    e.preventDefault()
    openFile(resolveNotePath(path))
  })

  app.whenReady().then(async () => {
    await ensureNotesDir()
    initialFile = fileFromArgv(process.argv)

    ipcMain.handle('notes:getTree', () => getTree())
    ipcMain.handle('notes:read', (_e, path: string) => readFile(path))
    ipcMain.handle('notes:write', (_e, path: string, content: string) => writeFile(path, content))
    ipcMain.handle('notes:getInitialFile', () => initialFile)
    ipcMain.handle('notes:getRoot', () => NOTES_DIR)

    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
