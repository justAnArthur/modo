import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// Focus, the Tab order and keys are the browser's: this runs Sortable in Chrome.
// motion's Reorder.Item has a keyboard layer of its own (a roving tab stop,
// Space, arrows, Home and End); Sortable keeps it from ever acting.
const withPage = domPage('sortable-page', page => page.getByRole('button', { name: 'Before' }).waitFor())

type List = 'item' | 'handle' | 'bare'

/** Each row's own `tabindex` attribute (`null`: none). */
const rowTabIndexes = (page: Page, list: List) =>
  page
    .locator(
      `[data-list=${list}] ${list === 'item' ? 'li' : list === 'handle' ? 'ul > li' : 'div[role=none] > div[role=none]'}`,
    )
    .evaluateAll(els => els.map(el => el.getAttribute('tabindex')))

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim())

const announced = (page: Page) => page.locator('[aria-live=assertive]').allTextContents()

/** The list's labels, in DOM order. */
const labels = (page: Page, list: List) =>
  page
    .locator(`[data-list=${list}] [aria-roledescription=sortable]`)
    .evaluateAll(
      (els, list) =>
        els.map(el => (list === 'item' ? el.textContent : el.closest('li, div[role=none]')?.textContent)?.trim()),
      list,
    )

for (const reset of [false, true]) {
  describe(`Sortable from the keyboard${reset ? ' under a reduced-motion reset' : ''}`, () => {
    test(
      'without a handle every item is a tab stop, and arrows alone move neither focus nor order',
      () =>
        withPage(reset, async page => {
          expect(await rowTabIndexes(page, 'item')).toEqual(['0', '0', '0'])
          await page.getByRole('button', { name: 'Before' }).focus()
          await page.keyboard.press('Tab')
          expect(await focused(page)).toBe('Apple')
          await page.keyboard.press('Tab')
          expect(await focused(page)).toBe('Banana')

          for (const key of ['ArrowDown', 'ArrowUp', 'End', 'Home']) {
            await page.keyboard.press(key)
            expect(await focused(page)).toBe('Banana')
          }
          expect(await labels(page, 'item')).toEqual(['Apple', 'Banana', 'Cherry'])
          expect((await announced(page)).join('')).toBe('')
        }),
      TEST_TIMEOUT,
    )

    test(
      'without a handle Space lifts, arrows move with an announcement, Space drops, Escape restores',
      () =>
        withPage(reset, async page => {
          await page.locator('[data-list=item] li').first().focus()
          await page.keyboard.press(' ')
          expect((await announced(page)).join('')).toContain('Lifted Apple, position 1 of 3')
          await page.keyboard.press('ArrowDown')
          expect(await labels(page, 'item')).toEqual(['Banana', 'Apple', 'Cherry'])
          expect((await announced(page)).join('')).toContain('Moved Apple to position 2 of 3')
          expect(await focused(page)).toBe('Apple')
          // Home and End aren't Sortable's moves, and motion's never run.
          await page.keyboard.press('End')
          await page.keyboard.press('Home')
          expect(await labels(page, 'item')).toEqual(['Banana', 'Apple', 'Cherry'])
          await page.keyboard.press(' ')
          expect((await announced(page)).join('')).toContain('Dropped Apple at position 2 of 3')
          // Dropped: arrows don't move it.
          await page.keyboard.press('ArrowDown')
          expect(await labels(page, 'item')).toEqual(['Banana', 'Apple', 'Cherry'])

          await page.keyboard.press(' ')
          await page.keyboard.press('ArrowDown')
          expect(await labels(page, 'item')).toEqual(['Banana', 'Cherry', 'Apple'])
          await page.keyboard.press('Escape')
          expect(await labels(page, 'item')).toEqual(['Banana', 'Apple', 'Cherry'])
          expect((await announced(page)).join('')).toContain('Cancelled. Apple is back at position 2 of 3')
        }),
      TEST_TIMEOUT,
    )

    for (const list of ['handle', 'bare'] as const) {
      test(
        `with a handle${list === 'bare' ? ' and as="none"' : ''} only the handles are tab stops, and they move the row`,
        () =>
          withPage(reset, async page => {
            expect(await rowTabIndexes(page, list)).toEqual([null, null, null])
            const handles = page.locator(`[data-list=${list}] button`)
            await handles.first().focus()
            expect(await focused(page)).toBe('Reorder Apple')
            await page.keyboard.press('Tab')
            expect(await focused(page)).toBe('Reorder Banana')
            await page.keyboard.press('Shift+Tab')

            // Arrows alone don't move focus or order.
            await page.keyboard.press('ArrowDown')
            expect(await focused(page)).toBe('Reorder Apple')
            expect(await labels(page, list)).toEqual(['Apple', 'Banana', 'Cherry'])

            await page.keyboard.press(' ')
            expect((await announced(page)).join('')).toContain('Lifted Apple, position 1 of 3')
            await page.keyboard.press('ArrowDown')
            expect(await labels(page, list)).toEqual(['Banana', 'Apple', 'Cherry'])
            expect((await announced(page)).join('')).toContain('Moved Apple to position 2 of 3')
            expect(await focused(page)).toBe('Reorder Apple')
            await page.keyboard.press(' ')
            expect((await announced(page)).join('')).toContain('Dropped Apple at position 2 of 3')
          }),
        TEST_TIMEOUT,
      )
    }
  })
}
