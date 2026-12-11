/*
 * Local addition (not part of Fluid Functionalism): a unified diff of one
 * file, read from a patch string, on the status hues and one surface step up
 * like Code.
 */

'use client'

import { type ReactNode, useMemo } from 'react'
import { useIcon } from '../../../lib/icon-context'
import { SURFACE_BG } from '../../../lib/surface-classes'
import { useLift } from '../../../lib/surface-context'
import { cn } from '../../../lib/utils'
import ScrollArea from '../../../primitives/layout/scroll-area'

type DiffLineKind = 'add' | 'remove' | 'context' | 'hunk'

interface DiffLine {
  kind: DiffLineKind
  text: string
  oldNo?: number
  newNo?: number
}

// Literal tables: UnoCSS only generates the classes it can read whole.
const ROW: Record<DiffLineKind, string> = {
  add: 'bg-modo-status-success/16',
  remove: 'bg-modo-status-error/16',
  context: '',
  hunk: 'bg-modo-hover text-modo-muted-foreground',
}
const SIGN: Record<DiffLineKind, string> = {
  add: 'text-modo-status-success',
  remove: 'text-modo-status-error',
  context: 'text-modo-muted-foreground',
  hunk: 'text-modo-muted-foreground',
}
const SIGN_CHAR: Record<DiffLineKind, string> = { add: '+', remove: '−', context: ' ', hunk: '' }

// What git prints above a file's hunks: never code.
const GIT_HEADER =
  /^(diff --git |index |(new|deleted) file mode |(old|new) mode |(dis)?similarity index |rename (from|to) |copy (from|to) |Binary files )/

/** Reads a unified diff (`@@ -a,b +c,d @@` hunks, `+`/`-`/space lines); file headers (`git diff`'s too) are skipped. */
function parsePatch(patch: string): DiffLine[] {
  const lines: DiffLine[] = []
  let oldNo = 0
  let newNo = 0
  // Between a file's first header line and its first hunk; a patch may also start straight with lines.
  let header = true
  const raws = patch.replace(/^\n+|\n+$/g, '').split('\n')
  for (const [i, raw] of raws.entries()) {
    if (raw.startsWith('diff --git ')) header = true
    if (header && (GIT_HEADER.test(raw) || raw.startsWith('---') || raw.startsWith('+++'))) continue
    // Inside hunks, a `---` / `+++` pair starts the next file (`diff -u` of several); alone it is a line that began with `--` or `++`.
    if (raw.startsWith('--- ') && raws[i + 1]?.startsWith('+++ ')) {
      header = true
      continue
    }
    // "\ No newline at end of file" annotates the line above it.
    if (raw.startsWith('\\')) continue

    const hunk = raw.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/)
    if (hunk) {
      header = false
      oldNo = Number(hunk[1])
      newNo = Number(hunk[2])
      lines.push({ kind: 'hunk', text: raw })
      continue
    }

    if (raw.startsWith('+')) lines.push({ kind: 'add', text: raw.slice(1), newNo: newNo++ })
    else if (raw.startsWith('-')) lines.push({ kind: 'remove', text: raw.slice(1), oldNo: oldNo++ })
    // A context line whose leading space was trimmed (an editor, a template's indent) still reads whole.
    else lines.push({ kind: 'context', text: raw.startsWith(' ') ? raw.slice(1) : raw, oldNo: oldNo++, newNo: newNo++ })
  }
  return lines
}

interface DiffProps {
  /** The change as a unified diff: hunk headers and `+`, `-` and space-prefixed lines. */
  patch: string
  /** The file's path, shown in the header with the added and removed counts. Omit it for a bare diff. */
  path?: string
  /** Show the old and new line numbers in the gutter. Defaults to `true`. */
  lineNumbers?: boolean
  /** Wrap long lines under their own text instead of scrolling sideways, for a narrow column. Defaults to `false`. */
  wrap?: boolean
  /** Extra content on the right of the header, such as an action. */
  actions?: ReactNode
  /** Classes for the frame. */
  className?: string
}

/**
 * One file's change as a unified diff: what was removed, what was added and
 * the lines around them.
 *
 * Pass the patch as text, the way `git diff` or an edit tool prints it. Each
 * added line is tinted with the success hue and each removed line with the
 * error hue, as tinted text on a wash rather than a solid fill; hunk headers
 * sit on the hover overlay. With a `path` the header counts the change
 * (`+12 −3`). Long lines scroll sideways under a fading edge (on the
 * platform's scrollbar, as Code does), or with
 * `wrap` break under their own text while the gutter holds still, and the
 * frame lifts one surface step above whatever holds it, as Code does.
 *
 * @example {@include ./examples.mdx}
 */
export default function Diff({ patch, path, lineNumbers = true, wrap = false, actions, className }: DiffProps) {
  const level = useLift(1)
  const FileIcon = useIcon('file-diff')
  const lines = useMemo(() => parsePatch(patch), [patch])
  const added = lines.filter(l => l.kind === 'add').length
  const removed = lines.filter(l => l.kind === 'remove').length

  const body = (
    <div className={cn('py-1 font-modo-mono text-modo-caption', wrap ? 'min-w-0' : 'w-max min-w-full')}>
      {lines.map((line, i) => (
        <div key={i} className={cn('flex min-w-full', ROW[line.kind])}>
          {lineNumbers && line.kind !== 'hunk' && (
            <span aria-hidden="true" className="flex w-16 shrink-0 select-none text-modo-muted-foreground tabular-nums">
              <span className="w-8 pr-1 text-right">{line.oldNo ?? ''}</span>
              <span className="w-8 pr-1 text-right">{line.newNo ?? ''}</span>
            </span>
          )}
          <span aria-hidden="true" className={cn('w-5 shrink-0 select-none text-center', SIGN[line.kind])}>
            {SIGN_CHAR[line.kind]}
          </span>
          <span className="sr-only">{line.kind === 'add' ? 'added' : line.kind === 'remove' ? 'removed' : ''}</span>
          <span
            className={cn(
              'pr-4 text-modo-foreground',
              wrap ? 'min-w-0 whitespace-pre-wrap break-words' : 'whitespace-pre',
            )}
          >
            {line.text || ' '}
          </span>
        </div>
      ))}
    </div>
  )

  return (
    <div className={cn('flex min-w-0 flex-col overflow-hidden rounded-modo-container', SURFACE_BG[level], className)}>
      {path && (
        <div className="flex h-9 items-center gap-2 border-b border-modo-border px-3">
          <FileIcon size={14} strokeWidth={1.5} className="shrink-0 text-modo-muted-foreground" />
          <span className="min-w-0 truncate font-modo-mono text-modo-caption text-modo-foreground">{path}</span>
          <span className="shrink-0 font-modo-mono text-modo-caption tabular-nums text-modo-status-success">
            +{added}
          </span>
          <span className="shrink-0 font-modo-mono text-modo-caption tabular-nums text-modo-status-error">
            −{removed}
          </span>
          {actions && <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>}
        </div>
      )}
      {wrap ? (
        body
      ) : (
        <ScrollArea native orientation="horizontal" viewportClassName="modo-scroll-fade-x">
          {body}
        </ScrollArea>
      )}
    </div>
  )
}

export type { DiffLine, DiffLineKind, DiffProps }
export { Diff, parsePatch }
