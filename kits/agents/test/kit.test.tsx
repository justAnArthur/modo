import { describe, expect, test } from 'bun:test'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import PartCard from '../components/cards/part-card'
import AgentFace, { agentFaceSvg } from '../components/people/agent-face'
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

  test('is an image without alt text, at its size', () => {
    const html = renderToStaticMarkup(<AgentFace tone="teal" seed="support" size={56} />)
    expect(html).toContain('alt=""')
    expect(html).toContain('width="56"')
    expect(html).toContain('src="data:image/svg+xml,')
  })

  test('only its own path imports just-ai-avatar, so the root entry works without the optional peer', () => {
    const importers = globSync('{index.ts,lib/**/*.ts,components/**/*.tsx,blocks/**/*.tsx}', { cwd: KIT }).filter(
      file => readFileSync(join(KIT, file), 'utf8').includes('@justanarthur/just-ai-avatar'),
    )
    expect(importers).toEqual(['components/people/agent-face/index.tsx'])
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

  test('takes its words from labels', () => {
    expect(card({ origin: 'registry', labels: { registry: 'From acme/registry' } })).toContain('From acme/registry')
  })
})
