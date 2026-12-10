import { expect, test } from 'bun:test'
import { resolve } from 'node:path'
import { discoverCssForFile } from '../../lib/src/node/discover'

const DOCS = resolve(import.meta.dir, '../docs')

// modo loads every stylesheet its discovery finds beside a shell slot's module (`@justanarthur/modo-ui/docs#Button`
// …) into the docs site. chrome.css is meant for every site on the chrome; the generic contract is opt-in (a site on its
// own theme, or on compat.css, would get a token cycle), so discovery must not find it.
test('modo loads chrome.css alone beside the docs slots', () => {
  expect(discoverCssForFile(resolve(DOCS, 'index.ts'))).toEqual([resolve(DOCS, 'chrome.css')])
})

test('the contract and element roles resolve by their package paths', () => {
  expect(import.meta.resolve('@justanarthur/modo-ui/docs/contract.css')).toBe(
    Bun.pathToFileURL(resolve(DOCS, 'theme/contract.css')).href,
  )
  expect(import.meta.resolve('@justanarthur/modo-ui/docs/elements.css')).toBe(
    Bun.pathToFileURL(resolve(DOCS, 'theme/elements.css')).href,
  )
})
