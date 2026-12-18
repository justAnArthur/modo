/*!
 * Local addition: a question asked in words, answered with a bar chart, for the agents kit.
 */

import { cn } from '@justanarthur/modo-ui/lib/utils'
import type { ReactNode } from 'react'

interface PlotBar {
  /** The bar's label, under it. */
  label: string
  /** Its value, over it. */
  value: number
}

interface OutputPlotProps {
  /** The question, as the person asked it. */
  question?: ReactNode
  /** The answer, one sentence. */
  answer?: ReactNode
  /** Who answered: its face. */
  avatar?: ReactNode
  /** The bars, in order. The highest is drawn in the team's full hue. */
  bars: PlotBar[]
  /** A line under the chart: what it counts, where it came from. */
  caption?: ReactNode
  /** Describes the chart for assistive tech; the bars themselves are hidden from it. */
  label: string
  /** What an empty chart says, and the header of the table a screen reader reads. Defaults to English. */
  labels?: Partial<{ empty: string; label: string; value: string }>
  /** Classes for the whole. */
  className?: string
}

/**
 * A question asked in words and the agent's answer, with the chart drawn
 * straight on the page: the team's hue for each bar, its full strength for the
 * highest.
 *
 * The bars are drawn for the eye; a screen reader gets `label` and a table
 * of the values. Without bars the chart says there is no data yet.
 *
 * @example {@include ./examples.mdx}
 */
export default function OutputPlot({
  question,
  answer,
  avatar,
  bars,
  caption,
  label,
  labels,
  className,
}: OutputPlotProps) {
  const words = { empty: 'No data yet.', label: 'Label', value: 'Value', ...labels }
  const top = Math.max(0, ...bars.map(bar => bar.value))
  return (
    <div className={cn('grid gap-6 text-modo-foreground', className)}>
      {(question || answer) && (
        <div className="grid gap-3 text-modo-body">
          {question && <p className="m-0 w-fit rounded-modo-2xl bg-modo-surface-3 px-4 py-2.5">{question}</p>}
          {answer && (
            <p className="m-0 flex items-center gap-3">
              {avatar}
              <span>{answer}</span>
            </p>
          )}
        </div>
      )}
      <figure className="m-0" aria-label={label}>
        {top > 0 ? (
          <div aria-hidden className="grid h-64 auto-cols-fr grid-flow-col items-end gap-2 md:gap-4">
            {bars.map(bar => (
              <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-modo-caption tabular-nums weight-modo-medium">{bar.value}</span>
                <span
                  className={cn('w-full rounded-t-modo-lg', bar.value === top ? 'bg-modo-tone' : 'bg-modo-tone-wash')}
                  style={{ height: `${(bar.value / top) * 84}%` }}
                />
                <span className="text-modo-caption weight-modo-medium">{bar.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="m-0 rounded-modo-2xl bg-modo-sunken p-6 text-center text-modo-body text-modo-muted-foreground">
            {words.empty}
          </p>
        )}
        {bars.length > 0 && (
          <table className="sr-only">
            <thead>
              <tr>
                <th scope="col">{words.label}</th>
                <th scope="col">{words.value}</th>
              </tr>
            </thead>
            <tbody>
              {bars.map(bar => (
                <tr key={bar.label}>
                  <th scope="row">{bar.label}</th>
                  <td>{bar.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {caption && <figcaption className="mt-4 text-modo-caption text-modo-muted-foreground">{caption}</figcaption>}
      </figure>
    </div>
  )
}

export type { OutputPlotProps, PlotBar }
export { OutputPlot }
