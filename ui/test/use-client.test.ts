import { afterAll, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { useClient } from '../../scripts/use-client'

const root = mkdtempSync(join(tmpdir(), 'use-client-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

function write(path: string, text: string) {
  mkdirSync(join(root, path, '..'), { recursive: true })
  writeFileSync(join(root, path), text)
  return join(root, path)
}

const sources: Record<string, string> = {
  'src/plain.tsx': "'use client'\nexport const a = 1\n",
  'src/after-comments.tsx': "/*! licence */\n// a note\n'use client'\nexport const b = 1\n",
  'src/after-strict.tsx': '\uFEFF\'use strict\';\n"use client";\nexport const c = 1\n',
  'src/mentions.ts': "// a comment that says 'use client'\nexport const d = 1\n",
  'src/late.ts': "export const e = 1\n'use client'\n",
}
for (const [path, text] of Object.entries(sources)) write(path, text)

// an output as Bun writes it: hoisted imports, then each module under a `// <path>` line
const output = (...modules: string[]) =>
  `import { x } from "react";\n${modules.map(path => `// ${path}\nconst m = 1;\n`).join('')}export { x };\n`

function build(outputs: Record<string, string>) {
  const files = Object.entries(outputs).map(([path, text]) => ({ fullPath: write(path, text), dts: false }))
  useClient.hooks.onBuildDone({ files, meta: { rootDir: root } })
  return (path: string) => readFileSync(join(root, path), 'utf8').startsWith('"use client";\n')
}

test('an output is marked exactly when it holds a client module, wherever Bun left the directive', () => {
  const marked = build({
    'dist/plain.js': output('src/plain.tsx'),
    'dist/after-comments.js': output('src/mentions.ts', 'src/after-comments.tsx'),
    'dist/after-strict.js': output('src/after-strict.tsx'),
    // Bun 1.5 keeps the directive on the entry that only re-exports
    'dist/entry.js': '"use client";\nimport { a } from "./plain.js";\nexport { a };\n',
    'dist/server.js': output('src/mentions.ts', 'src/late.ts'),
    // Bun 1.4 leaves it below the hoisted imports
    'dist/hoisted.js': 'import { x } from "react";\n// src/plain.tsx\n"use client";\nconst m = 1;\n',
  })
  expect(['plain', 'after-comments', 'after-strict', 'hoisted'].filter(name => !marked(`dist/${name}.js`))).toEqual([])
  expect(['entry', 'server'].filter(name => marked(`dist/${name}.js`))).toEqual([])
  expect(readFileSync(join(root, 'dist/hoisted.js'), 'utf8').match(/use client/g)).toHaveLength(1)
})

test('a module line naming no source, or a build with no client module, fails', () => {
  expect(() => build({ 'dist/gone.js': output('src/plain.tsx', 'src/gone.tsx') })).toThrow('src/gone.tsx')
  expect(() => build({ 'dist/server-only.js': output('src/mentions.ts') })).toThrow('no output holds a client module')
})
