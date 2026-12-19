import { defineConfig } from 'bunup'
import { useClient } from '../../scripts/use-client'

const shared = {
  format: 'esm',
  // Split: shared declarations land in shared chunks; unsplit, bunup drops the barrel's index.d.ts.
  dts: { inferTypes: true, splitting: true },
  sourceBase: '.',
  preferredTsconfig: './tsconfig.build.json',
  // modo-ui, react and the rest stay imports: modo-ui is a peer, so the host's copy (and its contexts) is the one in use
  packages: 'external',
} as const

// Every lib module is an entry, so each lands in a chunk of its own: the
// directive then marks exactly the client modules, and one chunk holds the
// island's context for the barrel and every subpath.
export default defineConfig({
  ...shared,
  entry: ['index.ts', '{components,blocks}/**/index.tsx', 'lib/*.{ts,tsx}'],
  target: 'browser',
  plugins: [useClient],
})
