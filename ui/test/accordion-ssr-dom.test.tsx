import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { renderToString } from 'react-dom/server'
import { domPage, TEST_TIMEOUT } from './dom-page'
import { SsrAccordion } from './fixtures/accordion-ssr-tree'

// The server HTML of a `hiddenUntilFound` Accordion, in Chrome: as served,
// before any script runs (what a visitor sees first, and what a crawler
// reads), and once the fixture has hydrated it.
const withPage = domPage(
  'accordion-ssr-page',
  page => page.getByRole('button', { name: 'Shipping' }).waitFor(),
  renderToString(<SsrAccordion />),
)

const panel = (page: Page) => page.locator('[role=region][aria-labelledby]').filter({ hasText: 'lighthouse' })
const rootHeight = (page: Page) => page.locator('#root > *').evaluate(el => el.getBoundingClientRect().height)

describe('Accordion hiddenUntilFound, server-rendered', () => {
  test(
    'as served, a closed panel holds its text unhidden, yet is collapsed, unfocusable and out of the accessibility tree',
    () =>
      withPage(
        false,
        async page => {
          const closed = panel(page)
          expect(await closed.getAttribute('hidden')).toBeNull()
          expect(await closed.getAttribute('inert')).toBe('')
          expect(await closed.textContent()).toContain('Packed by the lighthouse team.')
          expect(await closed.evaluate(el => el.getBoundingClientRect().height)).toBe(0)
          expect(await closed.isVisible()).toBe(false)
          // Tab goes from its trigger to the next trigger, past the link inside.
          await page.getByRole('button', { name: 'Shipping' }).focus()
          await page.keyboard.press('Tab')
          const focused = await page.evaluate(() => ({
            trigger: document.activeElement?.hasAttribute('aria-expanded'),
            inPanel: !!document.activeElement?.closest('[role=region][aria-labelledby]'),
          }))
          expect(focused).toEqual({ trigger: true, inPanel: false })
          const tree = await page.locator('#root').ariaSnapshot()
          expect(tree).toContain('Two working days.')
          expect(tree).not.toContain('lighthouse')
          expect(tree).not.toContain('Returns policy')
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'hydrated, it takes hidden="until-found" without a mismatch or a shift, and find in page opens it',
    () =>
      withPage(false, async page => {
        await page.waitForFunction(() => {
          const el = [...document.querySelectorAll('[role=region][aria-labelledby]')].find(e =>
            e.textContent?.includes('lighthouse'),
          )
          return el?.getAttribute('hidden') === 'until-found'
        })
        const closed = panel(page)
        expect(await closed.getAttribute('inert')).toBeNull()
        expect(await closed.evaluate(el => (el as HTMLElement).style.length)).toBe(0)
        expect(await page.evaluate(() => (window as unknown as { hydrationErrors: string[] }).hydrationErrors)).toEqual(
          [],
        )

        await closed.evaluate(el => el.dispatchEvent(new Event('beforematch')))
        await page.waitForFunction(() =>
          [...document.querySelectorAll('button[aria-expanded="true"]')].some(b => b.textContent?.includes('Shipping')),
        )
        expect(await closed.getAttribute('hidden')).toBeNull()
        expect(await closed.isVisible()).toBe(true)
      }),
    TEST_TIMEOUT,
  )

  test(
    'the accordion is as tall before hydration as after',
    async () => {
      let served = 0
      await withPage(
        false,
        async page => {
          served = await rootHeight(page)
        },
        { script: false },
      )
      await withPage(false, async page => {
        await page.waitForFunction(() => document.querySelector('[hidden="until-found"]'))
        expect(await rootHeight(page)).toBe(served)
      })
    },
    TEST_TIMEOUT,
  )
})
