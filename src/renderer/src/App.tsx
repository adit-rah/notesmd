import { useCallback, useEffect, useRef, useState } from 'react'
import type { TreeNode } from '../../preload'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import Viewer from './components/Viewer'
import Editor from './components/Editor'
import { toggleTask } from './lib/markdown'

type SaveStatus = 'idle' | 'saving' | 'saved'

function baseName(path: string): string {
  return path.split('/').pop() ?? path
}

export default function App() {
  const [tree, setTree] = useState<TreeNode[]>([])
  const [currentPath, setCurrentPath] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [mode, setMode] = useState<'view' | 'edit'>('view')
  const [sidebarOpen, setSidebarOpen] = useState(false) // collapsed by default
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  const dirtyRef = useRef(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()

  const refreshTree = useCallback(async () => {
    setTree(await window.api.getTree())
  }, [])

  const openNote = useCallback(async (path: string) => {
    const text = await window.api.read(path)
    dirtyRef.current = false
    setCurrentPath(path)
    setContent(text)
    setSaveStatus('idle')
    // Empty (likely new) files open straight into edit mode.
    setMode(text.trim() === '' ? 'edit' : 'view')
  }, [])

  // Initial load: tree + any file passed on the CLI.
  useEffect(() => {
    refreshTree()
    window.api.getInitialFile().then((path) => {
      if (path) openNote(path)
    })
    window.api.onOpen((path) => openNote(path))
  }, [refreshTree, openNote])

  // Debounced auto-save while editing.
  useEffect(() => {
    if (!dirtyRef.current || !currentPath) return
    setSaveStatus('saving')
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      await window.api.write(currentPath, content)
      dirtyRef.current = false
      setSaveStatus('saved')
      refreshTree() // surface newly created files in the sidebar
    }, 800)
    return () => clearTimeout(saveTimer.current)
  }, [content, currentPath, refreshTree])

  const onEdit = useCallback((value: string) => {
    dirtyRef.current = true
    setContent(value)
  }, [])

  // Checking a task box in view mode rewrites the source marker and auto-saves.
  const onToggleTask = useCallback((index: number, checked: boolean) => {
    if (!currentPath) return
    dirtyRef.current = true
    setContent((md) => toggleTask(md, index, checked))
  }, [currentPath])

  return (
    <div className="app">
      <TopBar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        fileName={currentPath ? baseName(currentPath) : null}
        mode={mode}
        onToggleMode={() => setMode((m) => (m === 'view' ? 'edit' : 'view'))}
        saveStatus={saveStatus}
        hasFile={currentPath !== null}
      />
      <div className="body">
        {sidebarOpen && (
          <Sidebar tree={tree} currentPath={currentPath} onSelect={openNote} />
        )}
        <div className="main">
          {currentPath === null ? (
            <div className="empty-state">
              <p>Open a note from the sidebar, or run <code>notesmd &lt;file.md&gt;</code>.</p>
            </div>
          ) : (
            <div className="content">
              {mode === 'view' ? (
                <Viewer content={content} onToggleTask={onToggleTask} />
              ) : (
                <Editor content={content} onChange={onEdit} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
