'use client'

import { Fragment, useMemo } from 'react'
import type { TokenType } from 'sugar-high'
import { parse } from 'sugar-high/core'
import { type Language, lang, languages } from 'sugar-high/lang'
import { SURFACE_BG } from '../../../lib/surface-classes'
import { useLift } from '../../../lib/surface-context'
import { cn } from '../../../lib/utils'
import ScrollArea from '../../layout/scroll-area'

// Literal class names so UnoCSS's extractor sees every one (same reason as
// SURFACE_BG); colors are the --modo-ui-syntax-* tokens in tokens/colors.css.
const TOKEN_CLASS: Record<TokenType, string> = {
  keyword: 'text-modo-syntax-keyword',
  string: 'text-modo-syntax-string',
  class: 'text-modo-syntax-class',
  entity: 'text-modo-syntax-entity',
  property: 'text-modo-syntax-property',
  comment: 'text-modo-syntax-comment italic',
  identifier: 'text-modo-syntax-identifier',
  jsxliterals: 'text-modo-syntax-jsx',
  sign: 'text-modo-syntax-sign',
  break: '',
  space: '',
}

function highlight(source: string, language: Language['id']) {
  const config = languages.find(l => l.id === language)?.config
  return parse(source, config).lines.map(line => (
    <Fragment key={line.index}>
      {line.index > 0 && '\n'}
      {line.tokens.map((t, i) => (
        <span key={i} className={TOKEN_CLASS[t.type]}>
          {t.value}
        </span>
      ))}
    </Fragment>
  ))
}

/**
 * Source code in the theme's syntax colors, one surface step above whatever
 * it sits on.
 *
 * sugar-high tokenizes; each token type takes a `--modo-ui-syntax-*` token from
 * tokens/colors.css, so code follows light and dark like everything else.
 * Long lines scroll sideways under a fading edge instead of wrapping, on the
 * platform's own scrollbar (ScrollArea's `native`), so hundreds of blocks
 * cost nothing while their column resizes. It is
 * also the docs chrome's Code slot: every example's source and every fenced
 * block on these pages renders through it.
 *
 * @example {@include ./examples.mdx}
 */
export default function Code({
  children,
  language = 'tsx',
  className,
}: {
  /** The source to show; surrounding blank lines are trimmed. */
  children: string
  /** Fence name, alias or extension (`tsx`, `css`, `sh`, …). Unknown names render as plain text. Defaults to `'tsx'`. */
  language?: string
  /** Extra classes for the frame. */
  className?: string
}) {
  const level = useLift(1)
  const id = lang(language)
  // The same element on every render, so React skips the token spans.
  const code = useMemo(() => {
    const source = children.trim()
    return <code>{id && id !== 'plaintext' ? highlight(source, id) : source}</code>
  }, [children, id])
  return (
    <ScrollArea
      native
      orientation="horizontal"
      viewportClassName="modo-scroll-fade-x"
      className={cn('rounded-modo-container', SURFACE_BG[level], className)}
    >
      <pre className="m-0 w-max min-w-full p-4 font-modo-mono text-modo-caption leading-relaxed text-modo-foreground">
        {code}
      </pre>
    </ScrollArea>
  )
}

export { Code }
