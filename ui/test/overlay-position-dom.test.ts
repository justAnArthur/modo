import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// Anchored overlays are positioned `fixed`: an open panel never makes the
// document taller, so closing it never moves the page.
const withPage = domPage('overlay-position-page', page =>
  page.getByRole('combobox', { name: 'At the bottom' }).waitFor(),
)

const metrics = (page: Page) =>
  page.evaluate(() => ({ height: document.documentElement.scrollHeight, y: Math.round(window.scrollY) }))

const listbox = (page: Page) => page.getByRole('listbox')

const box = async (page: Page, name: string) => {
  const trigger = await page.getByRole('combobox', { name }).boundingBox()
  const popup = await listbox(page).boundingBox()
  return { trigger: trigger!, popup: popup! }
}

describe('Anchored overlays', () => {
  test(
    'a Select open at the bottom of the page leaves the document height and the scroll alone',
    () =>
      withPage(false, async page => {
        // The page a few pixels taller than the viewport, scrolled to its end: an
        // `absolute` panel here grew the document by its height and, once closed,
        // the page jumped.
        const height = await page.evaluate(() => document.documentElement.scrollHeight)
        await page.setViewportSize({ width: 1024, height: height - 44 })
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
        const before = await metrics(page)
        // Every frame's height and scroll, from the first open to past the last
        // close (Base UI restores the scroll a few frames after it).
        await page.evaluate(() => {
          const seen = new Set<string>()
          Object.assign(window, { seen })
          const sample = () => {
            seen.add(`${document.documentElement.scrollHeight},${Math.round(window.scrollY)}`)
            requestAnimationFrame(sample)
          }
          sample()
        })

        const trigger = page.getByRole('combobox', { name: 'At the bottom' })
        for (const fruit of ['Mango', 'Plum']) {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
          // Fixed waits, not waits on the listbox: the panel's open and close
          // run to the end, as a person sees them, and the restore lands.
          await trigger.click()
          await page.waitForTimeout(500)
          await page.getByRole('option', { name: fruit }).click()
          await page.waitForTimeout(600)
          expect(await trigger.textContent()).toContain(fruit)
        }

        const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])
        expect(seen).toEqual([`${before.height},${before.y}`])
      }),
    TEST_TIMEOUT,
  )

  test(
    'follows its trigger while a scroll container scrolls',
    () =>
      withPage(true, async page => {
        await page.getByRole('combobox', { name: 'In a scroller' }).click()
        await listbox(page).waitFor()
        const at = await box(page, 'In a scroller')
        await page.getByTestId('scroller').evaluate(el => {
          el.scrollTop = 60
        })
        await page.waitForTimeout(100)
        const moved = await box(page, 'In a scroller')
        expect(moved.trigger.y).toBeCloseTo(at.trigger.y - 60, 0)
        expect(moved.popup.y - moved.trigger.y).toBeCloseTo(at.popup.y - at.trigger.y, 0)
      }),
    TEST_TIMEOUT,
  )

  test(
    'flips below a trigger that sits under a sticky header',
    () =>
      withPage(true, async page => {
        await page.getByRole('combobox', { name: 'Under the header' }).click()
        await listbox(page).waitFor()
        const { trigger, popup } = await box(page, 'Under the header')
        expect(popup.y).toBeGreaterThanOrEqual(trigger.y + trigger.height)
      }),
    TEST_TIMEOUT,
  )
})
