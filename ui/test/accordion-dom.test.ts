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

let out: string
let css: string
let browser: Browser

beforeAll(async () => {
  out = mkdtempSync(join(tmpdir(), 'modo-ui-accordion-'))
  const built = await Bun.build({
    entrypoints: [join(import.meta.dir, 'fixtures/accordion-page.tsx')],
    outdir: out,
    target: 'browser',
    splitting: true,
    naming: '[name].[ext]',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  if (!built.success) throw new AggregateError(built.logs, 'fixture build failed')
  // The package's own utilities and tokens, so the page lays out as on a host.
  const code = (await Promise.all(built.outputs.map(o => o.text()))).join('\n')
  const tokens = globSync('tokens/*.css', { cwd: join(import.meta.dir, '..') })
  css = tokens.map(t => readFileSync(join(import.meta.dir, '..', t), 'utf8')).join('\n')
  css += (await (await createGenerator(config)).generate(code)).css
  browser = await chromium.launch({ channel: 'chrome' })
})

afterAll(async () => {
  await browser?.close()
  rmSync(out, { recursive: true, force: true })
})

async function open(reset: boolean) {
  const page = await browser.newPage({ reducedMotion: reset ? 'reduce' : 'no-preference' })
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
  return page
}

/** The value `read` settles on within `timeout`, polled; the last one read if it never does. */
async function settle<T>(read: () => Promise<T>, want: T, timeout = 1500) {
  const end = Date.now() + timeout
  let value = await read()
  while (value !== want && Date.now() < end) {
    await Bun.sleep(25)
    value = await read()
  }
  return value
}

const panel = (page: Page) => page.locator('[role=region][aria-labelledby]').filter({ hasText: 'lighthouse' })
const hiddenOf = (page: Page) => panel(page).getAttribute('hidden')
const expanded = (page: Page) => page.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')

for (const reset of [false, true]) {
  describe(`Accordion hiddenUntilFound${reset ? ' under a reduced-motion reset' : ''}`, () => {
    test('a closed panel is in the DOM with hidden="until-found"', async () => {
      const page = await open(reset)
      expect(await hiddenOf(page)).toBe('until-found')
      expect(await expanded(page)).toBe('false')
      await page.close()
    })

    test('beforematch opens it at once, and closing hides it again', async () => {
      const page = await open(reset)
      await panel(page).evaluate(el => el.dispatchEvent(new Event('beforematch')))
      expect(await settle(() => expanded(page), 'true')).toBe('true')
      expect(await hiddenOf(page)).toBeNull()
      // Found text is laid out at once: no morph to wait for.
      const sizes = await panel(page).evaluate(el => {
        const inner = el.firstElementChild as HTMLElement
        return [inner.getBoundingClientRect().height, inner.scrollHeight]
      })
      expect(sizes[0]).toBeGreaterThan(0)
      expect(sizes[0]).toBe(sizes[1])

      await page.getByRole('button', { name: 'Shipping' }).click()
      expect(await settle(() => hiddenOf(page), 'until-found', 3000)).toBe('until-found')
      await page.close()
    })

    test('opened and closed by its trigger, it ends hidden and out of the Tab order', async () => {
      const page = await open(reset)
      const trigger = page.getByRole('button', { name: 'Shipping' })
      await trigger.click()
      expect(await settle(() => hiddenOf(page), null)).toBeNull()
      await trigger.click()
      expect(await settle(() => hiddenOf(page), 'until-found', 3000)).toBe('until-found')
      await trigger.focus()
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => document.activeElement?.textContent)).not.toBe('Returns policy')
      await page.close()
    })
  })
}
