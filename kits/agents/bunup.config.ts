import { readFileSync, writeFileSync } from 'node:fs'
import { type BunupPlugin, defineConfig } from 'bunup'

const shared = {
  format: 'esm',
  // Split: shared declarations land in shared chunks; unsplit, bunup drops the barrel's index.d.ts.
  dts: { inferTypes: true, splitting: true },
  sourceBase: '.',
  preferredTsconfig: './tsconfig.build.json',
  // modo-ui, react and the rest stay imports: modo-ui is a peer, so the host's copy (and its contexts) is the one in use
  packages: 'external',
} as const

// Bun keeps a module's 'use client' where the module lands in its chunk, below
// the hoisted imports, where it is no longer a directive. RSC hosts (Next.js)
// read it only as the file's first statement, so move it to the top of every
// output that holds one.
const DIRECTIVE = /^['"]use client['"];?\n/gm

const useClient: BunupPlugin = {
  name: 'use-client',
  hooks: {
    onBuildDone({ files }) {
      for (const { fullPath, dts } of files) {
        if (dts || !fullPath.endsWith('.js')) continue
        const code = readFileSync(fullPath, 'utf8')
        const stripped = code.replace(DIRECTIVE, '')
        if (stripped !== code) writeFileSync(fullPath, `"use client";\n${stripped}`)
      }
    },
  },
}

// Every lib module is an entry, so each lands in a chunk of its own: the
// directive then marks exactly the client modules.
export default defineConfig({
  ...shared,
  // agent-face/svg.ts is an entry of its own, so the face as SVG text stays out of the client chunk
  entry: ['index.ts', '{components,blocks}/**/index.tsx', 'components/people/agent-face/svg.ts', 'lib/*.{ts,tsx}'],
  target: 'browser',
  plugins: [useClient],
})
