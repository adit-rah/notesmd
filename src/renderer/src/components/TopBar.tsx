type SaveStatus = 'idle' | 'saving' | 'saved'

interface Props {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  fileName: string | null
  mode: 'view' | 'edit'
  onToggleMode: () => void
  saveStatus: SaveStatus
  hasFile: boolean
}

export default function TopBar({
  sidebarOpen,
  onToggleSidebar,
  fileName,
  mode,
  onToggleMode,
  saveStatus,
  hasFile
}: Props) {
  return (
    <div className="topbar">
      <button
        className="icon-btn"
        title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        onClick={onToggleSidebar}
      >
        ☰
      </button>
      <span className="topbar-title">{fileName ?? 'notesmd'}</span>
      <span className="topbar-spacer" />
      {mode === 'edit' && (
        <span className={'save-status ' + saveStatus}>
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : ''}
        </span>
      )}
      {hasFile && (
        <button className="mode-btn" onClick={onToggleMode}>
          {mode === 'view' ? 'Edit' : 'View'}
        </button>
      )}
    </div>
  )
}
