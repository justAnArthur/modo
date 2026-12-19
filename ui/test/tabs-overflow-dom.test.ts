import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// The fade lives in base.css, which the fixture's generated CSS leaves out; its font import is the host's.
const BASE = readFileSync(join(import.meta.dir, '../base.css'), 'utf8').replace(/^@import .*$/m, '')

const withPage = domPage('tabs-overflow-page', async page => {
  await page.addStyleTag({ content: BASE })
  await page.locator('[data-strip="wide-subtle"] [role=tablist]').waitFor()
})

const list = (page: Page, strip: string) => page.locator(`[data-strip="${strip}"] [role=tablist]`)

/** How opaque the list's start and end edges are drawn: 1 is crisp, 0 faded out. */
const edges = (page: Page, strip: string) =>
  list(page, strip).evaluate(el => {
    const style = getComputedStyle(el)
    return [style.getPropertyValue('--modo-ui-sf-start'), style.getPropertyValue('--modo-ui-sf-end')].map(Number)
  })

describe('a tab list wider than its container fades the edge with more to scroll', () => {
  for (const strip of ['narrow-subtle', 'narrow-segmented']) {
    test(
      `${strip}: the end fades until it is scrolled to, then the start`,
      () =>
        withPage(true, async page => {
          expect(await edges(page, strip)).toEqual([1, 0])
          await list(page, strip).evaluate(el => el.scrollTo({ left: el.scrollWidth }))
          await page.waitForTimeout(50)
          expect(await edges(page, strip)).toEqual([0, 1])
        }),
      TEST_TIMEOUT,
    )
  }

  test(
    'a list that fits keeps both edges crisp',
    () =>
      withPage(true, async page => {
        const fits = await list(page, 'wide-subtle').evaluate(el => el.scrollWidth <= el.clientWidth)
        expect(fits).toBe(true)
        expect(await edges(page, 'wide-subtle')).toEqual([1, 1])
      }),
    TEST_TIMEOUT,
  )
})
