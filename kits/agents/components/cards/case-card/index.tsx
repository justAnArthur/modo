/*!
 * Local addition: a use case, a problem with the team that takes it and the work it ships.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'
import { TONE_CLASS } from '../../../lib/tone'
import type { Fact, Tone } from '../../../lib/types'

interface CaseCardProps {
  /** The problem, in the reader's words. */
  problem: string
  /** What the team ships for it, one sentence. */
  ships: ReactNode
  /** Who takes it, when it runs, what it uses. */
  facts: Fact[]
  /** The work itself: an output fragment (a sheet, an inbox, a chat). */
  work: ReactNode
  /** The team's hue: the card's field. */
  tone: Tone
  /** The heading level of the problem. Defaults to `"h3"`. */
  headingLevel?: 'h2' | 'h3'
  /** Classes for the card. */
  className?: string
}

/**
 * One use case on its team's field: the problem as a headline, what ships for
 * it, the facts (who, when, with what), and the work itself beside them.
 *
 * The problem leads; what ships follows as a plain sentence under it, with no
 * label floating above it. The facts sit as label and value on one line, the
 * label in the team's ink. On a wide screen the copy takes five columns and
 * the work seven; on a phone the work follows the copy. Stack several in a
 * `CaseStack` to have each slide over the last.
 *
 * @example {@include ./examples.mdx}
 */
export default function CaseCard({
  problem,
  ships,
  facts,
  work,
  tone,
  headingLevel: Heading = 'h3',
  className,
}: CaseCardProps) {
  return (
    <article
      className={cn(
        'grid h-full gap-7 rounded-modo-3xl bg-modo-tone-field p-6 text-modo-foreground md:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14',
        TONE_CLASS[tone],
        className,
      )}
    >
      <div className="flex flex-col lg:self-stretch">
        <Heading className="m-0 max-w-[22ch] text-balance text-modo-display weight-modo-semibold">{problem}</Heading>
        <p className="m-0 mt-3 max-w-[34ch] text-modo-subtitle">{ships}</p>
        <dl className="m-0 mt-7 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 lg:mt-auto">
          {facts.map(fact => (
            <div key={fact.label} className="contents">
              <dt className="text-modo-caption weight-modo-semibold text-modo-tone-ink">{fact.label}</dt>
              <dd className="m-0 text-modo-body">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="min-w-0">{work}</div>
    </article>
  )
}

export type { CaseCardProps }
export { CaseCard }
