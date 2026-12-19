import { defineConfig } from 'bunup'
import { useClient } from '../scripts/use-client'

// package.json's `sideEffects` lists the TS sources as well as the CSS: Bun
// applies the field to the package it is bundling, and without the sources
// listed it drops the barrel's re-exported bindings (index.js then exports
// names it never declares). Consumers bundle dist/*.js, which stays
// side-effect free for them.
const shared = {
  format: 'esm',
  dts: { inferTypes: true },
  sourceBase: '.',
  preferredTsconfig: './tsconfig.build.json',
  // unocss is a devDependency: only its types reach preset.d.ts
  packages: 'external',
  // the `build` script clears dist/ once; per-build cleaning would wipe the other build
  clean: false,
} as const

// lib/motion.tsx loads motion's features by the package's own name: kept as
// written, a host's bundler splits them into a chunk of their own, and Bun
// weaves no chunk-preload runtime through the package's chunks.
interface Resolver {
  onResolve(options: { filter: RegExp }, resolve: (args: { path: string }) => { path: string; external: true }): void
}

const selfExternal = {
  name: 'self-external',
  setup(build: Resolver) {
    build.onResolve({ filter: /^@justanarthur\/modo-ui\// }, ({ path }) => ({ path, external: true }))
  },
}

// the components run in the browser; the UnoCSS preset and docs/vite.ts (a modo
// `vite` extension) in the host's Node config, which never strips types under
// node_modules, so both ship as JS (and the 4.0 codemod, run with node)
export default defineConfig([
  {
    ...shared,
    name: 'components',
    // Every lib module and item `variants.ts` is an entry, so each lands in a
    // chunk of its own: the directive then marks exactly the client modules,
    // and one chunk holds each context for the barrel and every subpath.
    // docs/index.ts is the docs chrome (`./docs`), which the barrel never imports.
    entry: [
      'index.ts',
      '{primitives,components,blocks}/**/index.tsx',
      'components/**/variants.ts',
      'lib/*.{ts,tsx}',
      'docs/index.ts',
    ],
    target: 'browser',
    plugins: [useClient, selfExternal],
  },
  // lib/cn/config is the merge groups as data, for a package that extends `cn` with utilities of its own
  {
    ...shared,
    name: 'preset',
    entry: ['preset.ts', 'docs/vite.ts', 'codemod/v4.ts', 'lib/cn/config.ts'],
    target: 'node',
  },
])
