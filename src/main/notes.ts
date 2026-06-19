import { homedir } from 'os'
import { join, resolve, isAbsolute, basename } from 'path'
import { promises as fs } from 'fs'

export const NOTES_DIR = join(homedir(), 'Notes')

/** Ensure the default ~/Notes folder exists. */
export async function ensureNotesDir(): Promise<string> {
  await fs.mkdir(NOTES_DIR, { recursive: true })
  return NOTES_DIR
}

export interface TreeNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: TreeNode[]
}

/** Recursively list markdown files and folders under `dir`. */
export async function getTree(dir: string = NOTES_DIR): Promise<TreeNode[]> {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }

  const nodes: TreeNode[] = []
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      const children = await getTree(full)
      if (children.length > 0) {
        nodes.push({ name: entry.name, path: full, type: 'directory', children })
      }
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      nodes.push({ name: entry.name, path: full, type: 'file' })
    }
  }

  // Directories first, then files, each alphabetical.
  nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
    return a.name.localeCompare(b.name)
  })
  return nodes
}

export async function readFile(path: string): Promise<string> {
  try {
    return await fs.readFile(path, 'utf-8')
  } catch {
    return '' // non-existent file → open empty, created on first save
  }
}

export async function writeFile(path: string, content: string): Promise<void> {
  await fs.mkdir(resolve(path, '..'), { recursive: true })
  await fs.writeFile(path, content, 'utf-8')
}

/**
 * Resolve a CLI/open-file argument to an absolute path.
 * Bare filenames are resolved inside ~/Notes; relative paths against cwd.
 */
export function resolveNotePath(arg: string, cwd: string = process.cwd()): string {
  if (isAbsolute(arg)) return arg
  if (basename(arg) === arg) return join(NOTES_DIR, arg) // bare filename
  return resolve(cwd, arg)
}
