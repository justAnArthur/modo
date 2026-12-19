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
// directive then marks exactly the client modules.
export default defineConfig({
  ...shared,
  // agent-face/svg.ts is an entry of its own, so the face as SVG text stays out of the client chunk
  entry: ['index.ts', '{components,blocks}/**/index.tsx', 'components/people/agent-face/svg.ts', 'lib/*.{ts,tsx}'],
  target: 'browser',
  plugins: [useClient],
})
