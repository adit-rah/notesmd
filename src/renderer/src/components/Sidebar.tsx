import { useState } from 'react'
import type { TreeNode } from '../../../preload'

interface Props {
  tree: TreeNode[]
  currentPath: string | null
  onSelect: (path: string) => void
}

function TreeItem({
  node,
  depth,
  currentPath,
  onSelect
}: {
  node: TreeNode
  depth: number
  currentPath: string | null
  onSelect: (path: string) => void
}) {
  const [open, setOpen] = useState(true)
  const pad = { paddingLeft: 8 + depth * 14 }

  if (node.type === 'directory') {
    return (
      <div>
        <div className="tree-row" style={pad} onClick={() => setOpen(!open)}>
          <span className="tree-caret">{open ? '▾' : '▸'}</span>
          <span className="tree-label">{node.name}</span>
        </div>
        {open &&
          node.children?.map((child) => (
            <TreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              currentPath={currentPath}
              onSelect={onSelect}
            />
          ))}
      </div>
    )
  }

  return (
    <div
      className={'tree-row tree-file' + (node.path === currentPath ? ' active' : '')}
      style={pad}
      onClick={() => onSelect(node.path)}
    >
      <span className="tree-label">{node.name}</span>
    </div>
  )
}

export default function Sidebar({ tree, currentPath, onSelect }: Props) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">Notes</div>
      <div className="sidebar-tree">
        {tree.length === 0 ? (
          <div className="sidebar-empty">No notes yet</div>
        ) : (
          tree.map((node) => (
            <TreeItem
              key={node.path}
              node={node}
              depth={0}
              currentPath={currentPath}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </div>
  )
}
