import { afterAll, beforeAll } from 'bun:test'
import { globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type Browser, chromium, type Page } from 'playwright-core'
import { createGenerator } from 'unocss'
import config from '../uno.config'

const ORIGIN = 'http://modo-ui.test'
// The reset the host sites ship for prefers-reduced-motion.
const RESET =
  '*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}'

// A cold Chrome on a shared CI runner takes several seconds to start, and the
// fixture build plus UnoCSS over its bundle a few more: bun's 5s hook default
// isn't enough (main's first run timed out in this hook). Each interaction
// is a few hundred milliseconds; its timeout only bounds a hang.
const SETUP_TIMEOUT = 60_000
export const TEST_TIMEOUT = 15_000

/**
 * Runs a fixture page from `test/fixtures/<name>.tsx` in Chrome (the system
 * install; CI's runner ships one), for what only a browser does: focus, keys,
 * `hidden="until-found"`. Registers the file's build and browser hooks, and
 * returns `withPage(reset, run)`: a fresh page, closed once `run` is done,
 * with the host sites' reduced-motion reset when `reset`. `html` is server
 * HTML to serve in `#root` for the fixture to hydrate; `{ script: false }`
 * serves it alone, as a visitor (or a crawler) gets it before hydration.
 */
export function domPage(name: string, ready: (page: Page) => Promise<unknown>, html = '') {
  let out: string
  let css: string
  let browser: Browser | undefined

  beforeAll(async () => {
    out = mkdtempSync(join(tmpdir(), `modo-ui-${name}-`))
    const built = await Bun.build({
      entrypoints: [join(import.meta.dir, `fixtures/${name}.tsx`)],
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

  return async function withPage(
    reset: boolean,
    run: (page: Page) => Promise<void>,
    { script = true }: { script?: boolean } = {},
  ) {
    const page = await browser!.newPage({ reducedMotion: reset ? 'reduce' : 'no-preference' })
    try {
      await page.route(`${ORIGIN}/**`, route => {
        const path = new URL(route.request().url()).pathname
        if (path === '/') {
          const style = `<style>${css}</style>${reset ? `<style>${RESET}</style>` : ''}`
          return route.fulfill({
            contentType: 'text/html',
            body: `<!doctype html>${style}<div id="root">${html}</div>${script ? `<script type="module" src="/${name}.js"></script>` : ''}`,
          })
        }
        return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(out, path)) })
      })
      await page.goto(`${ORIGIN}/`)
      await ready(page)
      await run(page)
    } finally {
      await page.close()
    }
  }
}
