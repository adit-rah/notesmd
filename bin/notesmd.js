#!/usr/bin/env node
'use strict'

// Cross-platform launcher for the notesmd app.
// `notesmd <file.md>` opens the file (bare names resolve inside ~/Notes,
// relative paths against the current directory). With no arg it opens ~/Notes.
const { spawn } = require('child_process')
const path = require('path')
const fs = require('fs')

const pkgRoot = path.resolve(__dirname, '..')
const builtMain = path.join(pkgRoot, 'out', 'main', 'index.js')

if (!fs.existsSync(builtMain)) {
  console.error('notesmd is not built yet. Run `npm run build` in ' + pkgRoot)
  process.exit(1)
}

// In a plain Node context, requiring electron yields the path to its binary.
const electron = require('electron')

const arg = process.argv[2]
const args = [pkgRoot]
if (arg) args.push(arg) // pass raw; the app resolves bare/relative/absolute paths

const child = spawn(electron, args, {
  stdio: 'ignore',
  detached: true,
  cwd: process.cwd() // so relative paths resolve against the user's shell
})
child.unref()
