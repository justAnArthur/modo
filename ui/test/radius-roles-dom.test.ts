import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// The popups portal out of their case, so they are found by role (the Calendar's caption has listboxes too).
const SELECT = '[role=listbox][aria-orientation=vertical]'
const withPage = domPage('radius-roles-page', page =>
  Promise.all([page.locator(SELECT).waitFor(), page.getByRole('dialog').waitFor()]),
)

const CASES = ['tabs', 'radio', 'choice-list', 'accordion', 'calendar', 'card', 'select', 'popover'] as const

/** Each case's item and container corners as `border-top-left-radius` in px, the popups' from their portals. */
function corners(page: Page) {
  return page.evaluate(
    ([cases, select]) => {
      /** The portal a popup part sits in: its ancestor right under <body>. */
      const portal = (el: Element | null) => {
        while (el?.parentElement && el.parentElement !== document.body) el = el.parentElement
        return el
      }
      const scope: Record<string, () => Element | null> = {
        select: () => portal(document.querySelector(select!)),
        popover: () => portal(document.querySelector('[role=dialog]')),
      }
      const radii = (root: Element | null, role: string) =>
        [...(root?.querySelectorAll(`.rounded-modo-${role}`) ?? [])].map(el =>
          Number.parseFloat(getComputedStyle(el).borderTopLeftRadius),
        )
      return Object.fromEntries(
        cases.map(name => {
          const root = scope[name]?.() ?? document.querySelector(`[data-case="${name}"]`)
          return [name, { item: radii(root, 'item'), container: radii(root, 'container') }]
        }),
      )
    },
    [CASES as unknown as string[], SELECT] as const,
  )
}

/**
 * Sets the variables on <html> and waits, up to 2s, for every item and container corner on the page to read `want`:
 * rows with `transition-all` tween even the reset's 0.01ms, and an overlay's layers restyle a few frames late. On a
 * timeout the assertions that follow report which corner is off.
 */
async function setRoot(page: Page, vars: Record<string, string>, want: { item: number; container: number }) {
  await page.evaluate(vars => {
    for (const [name, value] of Object.entries(vars)) document.documentElement.style.setProperty(name, value)
  }, vars)
  await page
    .waitForFunction(
      want =>
        Object.entries(want).every(([role, px]) =>
          [...document.querySelectorAll(`.rounded-modo-${role}`)].every(
            el => Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) === px,
          ),
        ),
      want,
      { timeout: 2000 },
    )
    .catch(() => {})
}

describe('the item and container corners', () => {
  test(
    'every item- and container-shaped component draws them, 8px and 12px by default',
    () =>
      withPage(true, async page => {
        const found = await corners(page)
        for (const name of CASES) {
          const { item, container } = found[name]!
          expect(item.length + container.length, `${name} draws neither corner`).toBeGreaterThan(0)
          for (const value of item) expect(value, `${name} item`).toBe(8)
          for (const value of container) expect(value, `${name} container`).toBe(12)
        }
        // the ones each role is for
        for (const name of ['tabs', 'radio', 'choice-list', 'accordion', 'calendar', 'select'] as const)
          expect(found[name]!.item.length, name).toBeGreaterThan(0)
        for (const name of ['tabs', 'card', 'select', 'popover'] as const)
          expect(found[name]!.container.length, name).toBeGreaterThan(0)
      }),
    TEST_TIMEOUT,
  )

  test(
    '--modo-ui-radius-item and --modo-ui-radius-container set them on every one, apart from the knob',
    () =>
      withPage(true, async page => {
        await setRoot(
          page,
          { '--modo-ui-radius-item': '24px', '--modo-ui-radius-container': '0.75rem' },
          { item: 24, container: 12 },
        )
        const found = await corners(page)
        for (const name of CASES) {
          for (const value of found[name]!.item) expect(value, `${name} item`).toBe(24)
          for (const value of found[name]!.container) expect(value, `${name} container`).toBe(12)
        }
        await setRoot(page, { '--modo-ui-radius-container': '18px' }, { item: 24, container: 18 })
        const again = await corners(page)
        for (const name of CASES)
          for (const value of again[name]!.container) expect(value, `${name} container`).toBe(18)
        // the focus ring stays 2px outside the item
        const ring = await page.evaluate(() => {
          const el = document.createElement('div')
          el.className = 'rounded-modo-focus-ring'
          document.body.append(el)
          return Number.parseFloat(getComputedStyle(el).borderTopLeftRadius)
        })
        expect(ring).toBe(26)
      }),
    TEST_TIMEOUT,
  )
})
