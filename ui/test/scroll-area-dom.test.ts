import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// Base UI's viewport writes an inline `overflow: scroll`, so only a browser
// shows whether a trackpad swipe moves an axis the orientation leaves out.
const withPage = domPage('scroll-area-page', page => page.locator('[data-area="both-native"]').waitFor())

const viewport = (page: Page, area: string) => page.locator(`[data-area="${area}"] [data-slot=scroll-area-viewport]`)

/** Swipes over the area, sideways and down, and reads where the viewport came to rest and the edges `modo-scroll-fade` reads. */
async function swipe(page: Page, area: string) {
  const box = (await viewport(page, area).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(40, 0)
  await page.mouse.wheel(0, 40)
  await page.waitForTimeout(100)
  const rest = await viewport(page, area).evaluate(el => ({
    x: el.scrollLeft,
    y: el.scrollTop,
    xStart: getComputedStyle(el).getPropertyValue('--scroll-area-overflow-x-start'),
    yStart: getComputedStyle(el).getPropertyValue('--scroll-area-overflow-y-start'),
  }))
  expect(rest.xStart).toBe(`${rest.x}px`)
  expect(rest.yStart).toBe(`${rest.y}px`)
  return { x: rest.x, y: rest.y }
}

for (const native of [false, true]) {
  const suffix = native ? '-native' : ''

  describe(`ScrollArea${native ? ' (native)' : ''} scrolls only along its orientation`, () => {
    test(
      'vertical: down, never sideways',
      () =>
        withPage(true, async page => {
          expect(await swipe(page, `vertical${suffix}`)).toEqual({ x: 0, y: 40 })
        }),
      TEST_TIMEOUT,
    )

    test(
      'horizontal: sideways, never down',
      () =>
        withPage(true, async page => {
          expect(await swipe(page, `horizontal${suffix}`)).toEqual({ x: 2, y: 0 })
        }),
      TEST_TIMEOUT,
    )

    test(
      'both: either way',
      () =>
        withPage(true, async page => {
          expect(await swipe(page, `both${suffix}`)).toEqual({ x: 2, y: 40 })
        }),
      TEST_TIMEOUT,
    )
  })
}
