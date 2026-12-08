import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type Browser, chromium, type Page } from 'playwright-core'
import { createGenerator } from 'unocss'
import config from '../uno.config'

// hidden="until-found" and `beforematch` are the browser's: this runs the
// Accordion in Chrome (the system install; CI's runner ships one).
const ORIGIN = 'http://accordion.test'
// The reset the host sites ship for prefers-reduced-motion.
const RESET =
  '*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}'

// A cold Chrome on a shared CI runner takes several seconds to start, and the
// fixture build plus UnoCSS over its bundle a few more: bun's 5s hook default
// isn't enough (main's first run timed out in this hook). Each interaction
// below is a few hundred milliseconds; its timeout only bounds a hang.
const SETUP_TIMEOUT = 60_000
const TEST_TIMEOUT = 15_000

let out: string
let css: string
let browser: Browser | undefined

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), 'modo-ui-accordion-'))
  const built = await Bun.build({
    entrypoints: [join(import.meta.dir, 'fixtures/accordion-page.tsx')],
    outdir: out,
    target: 'browser',
    splitting: true,
    naming: '[name].[ext]',
    // The package's own subpaths (lib/motion's lazy features) from source, so
    // the test needs no dist/ build.
    conditions: ['source'],
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  if (!built.success) throw new AggregateError(built.logs, 'fixture build failed')
  // The package's own utilities and tokens, so the page lays out as on a host.
  const code = (await Promise.all(built.outputs.map(o => o.text()))).join('\n')
  const tokens = globSync('tokens/*.css', { cwd: join(import.meta.dir, '..') })
  css = tokens.map(t => readFileSync(join(import.meta.dir, '..', t), 'utf8')).join('\n')
  css += (await (await createGenerator(config)).generate(code)).css
  // One browser for the file; each test opens and closes its own page.
  browser = await chromium.launch({ channel: 'chrome' })
}, SETUP_TIMEOUT)

afterAll(async () => {
  await browser?.close()
  rmSync(out, { recursive: true, force: true })
}, SETUP_TIMEOUT)

/** A fresh page on the fixture; closed once `run` is done, pass or fail. */
async function withPage(reset: boolean, run: (page: Page) => Promise<void>) {
  const page = await browser!.newPage({ reducedMotion: reset ? 'reduce' : 'no-preference' })
  try {
    await page.route(`${ORIGIN}/**`, route => {
      const path = new URL(route.request().url()).pathname
      if (path === '/') {
        const style = `<style>${css}</style>${reset ? `<style>${RESET}</style>` : ''}`
        return route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html>${style}<div id="root"></div><script type="module" src="/accordion-page.js"></script>`,
        })
      }
      return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(out, path)) })
    })
    await page.goto(`${ORIGIN}/`)
    await page.getByRole('button', { name: 'Shipping' }).waitFor()
    await run(page)
  } finally {
    await page.close()
  }
}

const PANEL = '[role=region][aria-labelledby]'
const panel = (page: Page) => page.locator(PANEL).filter({ hasText: 'lighthouse' })
const hiddenOf = (page: Page) => panel(page).getAttribute('hidden')
const expanded = (page: Page) => page.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')

/** Waits until the panel's `hidden` attribute is `value` (`null`: absent). */
const panelHidden = (page: Page, value: string | null) =>
  page.waitForFunction(
    ([selector, want]) => {
      const el = [...document.querySelectorAll(selector)].find(e => e.textContent?.includes('lighthouse'))
      return el?.getAttribute('hidden') === want
    },
    [PANEL, value] as const,
  )

for (const reset of [false, true]) {
  describe(`Accordion hiddenUntilFound${reset ? ' under a reduced-motion reset' : ''}`, () => {
    test(
      'a closed panel is in the DOM with hidden="until-found"',
      () =>
        withPage(reset, async page => {
          expect(await hiddenOf(page)).toBe('until-found')
          expect(await expanded(page)).toBe('false')
        }),
      TEST_TIMEOUT,
    )

    test(
      'beforematch opens it at once, and closing hides it again',
      () =>
        withPage(reset, async page => {
          await panel(page).evaluate(el => el.dispatchEvent(new Event('beforematch')))
          await page.waitForFunction(() => document.querySelector('[aria-expanded="true"]') !== null)
          expect(await expanded(page)).toBe('true')
          expect(await hiddenOf(page)).toBeNull()
          // Found text is laid out at once: no morph to wait for.
          const [height, natural] = await panel(page).evaluate(el => {
            const inner = el.firstElementChild as HTMLElement
            return [inner.getBoundingClientRect().height, inner.scrollHeight]
          })
          expect(height).toBeGreaterThan(0)
          expect(height).toBe(natural!)

          await page.getByRole('button', { name: 'Shipping' }).click()
          await panelHidden(page, 'until-found')
        }),
      TEST_TIMEOUT,
    )

    test(
      'opened and closed by its trigger, it ends hidden and out of the Tab order',
      () =>
        withPage(reset, async page => {
          const trigger = page.getByRole('button', { name: 'Shipping' })
          await trigger.click()
          await panelHidden(page, null)
          await trigger.click()
          await panelHidden(page, 'until-found')
          await trigger.focus()
          await page.keyboard.press('Tab')
          expect(await page.evaluate(() => document.activeElement?.textContent)).not.toBe('Returns policy')
        }),
      TEST_TIMEOUT,
    )
  })
}
