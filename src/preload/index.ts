import { contextBridge, ipcRenderer } from 'electron'

export interface TreeNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: TreeNode[]
}

const api = {
  getTree: (): Promise<TreeNode[]> => ipcRenderer.invoke('notes:getTree'),
  read: (path: string): Promise<string> => ipcRenderer.invoke('notes:read', path),
  write: (path: string, content: string): Promise<void> =>
    ipcRenderer.invoke('notes:write', path, content),
  getInitialFile: (): Promise<string | null> => ipcRenderer.invoke('notes:getInitialFile'),
  getRoot: (): Promise<string> => ipcRenderer.invoke('notes:getRoot'),
  // Fired when a file is opened while the app is already running.
  onOpen: (cb: (path: string) => void): void => {
    ipcRenderer.on('note:open', (_e, path: string) => cb(path))
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
