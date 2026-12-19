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

/** The list's mask and fade size, so a missing class or size utility shows. */
const mask = (page: Page, strip: string) =>
  list(page, strip).evaluate(el => {
    const style = getComputedStyle(el)
    return { image: style.maskImage, size: style.getPropertyValue('--modo-ui-scroll-fade-size') }
  })

describe('a tab list wider than its container fades the edge with more to scroll', () => {
  for (const strip of ['narrow-subtle', 'narrow-segmented']) {
    for (const reset of [true, false]) {
      test(
        `${strip}${reset ? '' : ', with motion'}: the end fades until it is scrolled to, then the start`,
        () =>
          withPage(reset, async page => {
            expect(await mask(page, strip)).toMatchObject({ size: '24px' })
            expect(await edges(page, strip)).toEqual([1, 0])
            await list(page, strip).evaluate(el => el.scrollTo({ left: el.scrollWidth }))
            await page.waitForTimeout(50)
            expect(await edges(page, strip)).toEqual([0, 1])
          }),
        TEST_TIMEOUT,
      )
    }

    test(
      `${strip}: a tab focused by key stops clear of the fade`,
      () =>
        withPage(false, async page => {
          await list(page, strip).getByRole('tab', { name: 'Chat' }).focus()
          for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
          await page.waitForTimeout(100)
          const tab = (await list(page, strip).getByRole('tab', { name: 'Activity' }).boundingBox())!
          const box = (await list(page, strip).boundingBox())!
          expect(tab.x + tab.width).toBeLessThanOrEqual(box.x + box.width - 24 + 1)
        }),
      TEST_TIMEOUT,
    )
  }

  test(
    'a list that fits wears the fade, and keeps both edges crisp',
    () =>
      withPage(true, async page => {
        const fits = await list(page, 'wide-subtle').evaluate(el => el.scrollWidth <= el.clientWidth)
        expect(fits).toBe(true)
        // the scroll-aware mask is on, its edges at full opacity
        expect((await mask(page, 'wide-subtle')).image).toContain('linear-gradient')
        expect(await edges(page, 'wide-subtle')).toEqual([1, 1])
      }),
    TEST_TIMEOUT,
  )

  test(
    'where the browser cannot read the scroll, an aware list drops the fade',
    () =>
      withPage(true, async page => {
        // Chrome takes the supported branch, so the rule the others read is checked as written
        const rule = await page.evaluate(
          () =>
            [...document.styleSheets]
              .flatMap(sheet => [...sheet.cssRules])
              .filter((each): each is CSSSupportsRule => each instanceof CSSSupportsRule)
              .find(each => each.conditionText === 'not (animation-timeline: scroll())')?.cssText,
        )
        expect(rule).toContain('.modo-scroll-fade-aware.modo-scroll-fade-x')
        expect(rule).toContain('mask-image: none')
      }),
    TEST_TIMEOUT,
  )
})
