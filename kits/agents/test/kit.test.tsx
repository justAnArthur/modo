import { describe, expect, test } from 'bun:test'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import PartCard from '../components/cards/part-card'
import AgentFace from '../components/people/agent-face'
import { agentFaceSvg, idPrefixOf } from '../components/people/agent-face/svg'
import { TONE_HUE } from '../lib/tone'
import type { Tone } from '../lib/types'

const KIT = join(import.meta.dir, '..')

describe('TONE_HUE', () => {
  test("each chromatic tone's angle is its badge colour's, in ui's tokens", () => {
    const colors = readFileSync(join(KIT, '../../ui/tokens/colors.css'), 'utf8')
    for (const [tone, hue] of Object.entries(TONE_HUE) as [Tone, number][]) {
      if (tone === 'gray') continue
      const token = colors.match(new RegExp(`--modo-ui-badge-${tone}: oklch\\([\\d.]+ [\\d.]+ ([\\d.]+)\\)`))
      expect({ tone, hue: Number(token?.[1]) }).toEqual({ tone, hue })
    }
  })
})

describe('AgentFace', () => {
  test('draws the same face for the same seed, on its tone', () => {
    const svg = agentFaceSvg({ tone: 'teal', seed: 'support' })
    expect(agentFaceSvg({ tone: 'teal', seed: 'support' })).toBe(svg)
    expect(agentFaceSvg({ tone: 'amber', seed: 'support' })).not.toBe(svg)
  })

  test('prefixes its ids with the seed made a valid XML name', () => {
    expect(idPrefixOf('support')).toBe('face-support')
    expect(idPrefixOf('a.b')).toBe('face-a_2e_b')
    expect(idPrefixOf('a_b')).toBe('face-a_5f_b')
    const seeds = ['a.b', 'a_b', 'a-b', 'a b', 'a_2e_b', 'ab', 'a/b', 'é']
    expect(new Set(seeds.map(idPrefixOf)).size).toBe(seeds.length)
    for (const seed of seeds) expect(idPrefixOf(seed)).toMatch(/^face-[A-Za-z0-9_-]+$/)
    const ids = [...agentFaceSvg({ tone: 'teal', seed: '2 desk/ops' }).matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id!)
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) expect(id.startsWith(idPrefixOf('2 desk/ops'))).toBe(true)
  })

  test("its svg module has no 'use client', so a server component can call it", () => {
    const svg = readFileSync(join(KIT, 'components/people/agent-face/svg.ts'), 'utf8')
    const directive = /^['"]use client['"];?$/m
    expect(svg).not.toMatch(directive)
    expect(readFileSync(join(KIT, 'components/people/agent-face/index.tsx'), 'utf8')).toMatch(directive)
  })

  test('is an image without alt text, at its size', () => {
    const html = renderToStaticMarkup(<AgentFace tone="teal" seed="support" size={56} />)
    expect(html).toContain('alt=""')
    expect(html).toContain('width="56"')
    expect(html).toContain('src="data:image/svg+xml,')
  })

  test('only its svg module imports just-ai-avatar, so the root entry works without the optional peer', () => {
    const importers = globSync('{index.ts,lib/**/*.ts,components/**/*.{ts,tsx},blocks/**/*.{ts,tsx}}', {
      cwd: KIT,
    }).filter(file =>
      new Bun.Transpiler({ loader: 'tsx' })
        .scanImports(readFileSync(join(KIT, file), 'utf8'))
        .some(({ path }) => path.startsWith('@justanarthur/just-ai-avatar')),
    )
    expect(importers).toEqual(['components/people/agent-face/svg.ts'])
    expect(readFileSync(join(KIT, 'index.ts'), 'utf8')).not.toContain('agent-face')
  })
})

describe('PartCard', () => {
  const card = (props: Partial<Parameters<typeof PartCard>[0]> = {}) =>
    renderToStaticMarkup(
      <PartCard name="Web search" what="Searches the web." path="tools/web-search" origin="built-in" {...props} />,
    )

  test('names its origin and its path', () => {
    const html = card()
    expect(html).toContain('Built in')
    expect(html).toContain('tools/web-search')
    expect(card({ origin: 'registry' })).toContain('In the registry')
    expect(card({ origin: 'extension' })).toContain('Extension')
  })

  test('is a link with href, a button with onSelect, and neither without', () => {
    expect(card({ href: '#web-search' })).toContain('href="#web-search"')
    expect(card({ onSelect: () => {} })).toContain('<button type="button"')
    expect(card()).not.toMatch(/<a |<button/)
  })

  test('wraps a long path instead of cutting it', () => {
    const html = card({ path: 'registry/connection/some-very-long-item-name-that-would-not-fit' })
    expect(html).toContain('some-very-long-item-name-that-would-not-fit')
    expect(html).not.toContain('truncate')
    expect(html).toContain('[overflow-wrap:anywhere]')
  })

  test('takes its words from labels', () => {
    expect(card({ origin: 'registry', labels: { registry: 'From acme/registry' } })).toContain('From acme/registry')
  })
})
