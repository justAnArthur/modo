/*!
 * Local addition: a one-page report an agent wrote, for the agents kit's output fragments.
 */

import type { ReactNode } from 'react'
import OutputPaper, { type OutputAgent } from '../output-paper'

interface OutputSheetProps {
  /** Who wrote it. */
  agent: OutputAgent
  /** When. */
  time?: string
  /** The report's title. */
  title: string
  /** Its lines, each one finding. */
  lines: string[]
  /** A line under them. */
  footer?: ReactNode
  /** Shown instead of the lines while the agent is still writing. Defaults to none: an empty sheet says so. */
  loading?: boolean
  /** Classes for the paper. Defaults to `'max-w-110'`. */
  className?: string
}

/**
 * A one-page report: a title and a few findings, each on a soft row of the
 * team's hue.
 *
 * Set on an `OutputPaper`. Inside a tone scope (a `ToneField`, a `CaseCard`)
 * the rows take that team's tint. With no lines it says there is nothing yet;
 * while `loading` it says the agent is writing.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputSheet({
  agent,
  time,
  title,
  lines,
  footer,
  loading = false,
  className = 'max-w-110',
}: OutputSheetProps) {
  const empty = loading ? 'Writing…' : 'Nothing to report yet.'
  return (
    <OutputPaper agent={agent} time={time} title={title} footer={footer} className={className}>
      {lines.length > 0 && !loading ? (
        <ul className="m-0 grid list-none gap-1.5 p-0">
          {lines.map(line => (
            <li key={line} className="rounded-modo-lg bg-modo-tone-soft px-2.5 py-1.5 text-modo-body">
              {line}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-modo-body text-modo-muted-foreground">{empty}</p>
      )}
    </OutputPaper>
  )
}

export type { OutputSheetProps }
export { OutputSheet }
