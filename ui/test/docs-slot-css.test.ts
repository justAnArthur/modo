import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import pkg from '../package.json'

const DOCS = resolve(import.meta.dir, '../docs')

// modo loads every stylesheet beside a shell slot's module (`@justanarthur/modo-ui/docs#Button` …) into the
// docs site. chrome.css is meant for every site on the chrome; the generic contract is opt-in (a site on its own
// theme, or on compat.css, would get a token cycle), so it must not sit beside the slots.
test('the docs slots folder holds chrome.css as its only stylesheet', () => {
  expect(readdirSync(DOCS).filter(file => file.endsWith('.css'))).toEqual(['chrome.css'])
})

test('the contract and element roles keep their export paths', () => {
  const exports = pkg.exports as Record<string, unknown>
  expect(exports['./docs/contract.css']).toBe('./docs/theme/contract.css')
  expect(exports['./docs/elements.css']).toBe('./docs/theme/elements.css')
  for (const file of ['contract.css', 'elements.css']) expect(readdirSync(resolve(DOCS, 'theme'))).toContain(file)
})
