/*!
 * Local addition (not part of Fluid Functionalism): chapters for a long
 * conversation. A ghost icon button opens a Popover with the chapters as a
 * ChoiceList; picking one scrolls its break, a titled hairline, into view.
 * Generalised from the AI app's transcript.
 */

'use client'

import Button from '@justanarthur/modo-ui/components/actions/button'
import List, { LIST_POPOVER } from '@justanarthur/modo-ui/components/data-display/list'
import ChoiceList from '@justanarthur/modo-ui/components/inputs/choice-list'
import Popover from '@justanarthur/modo-ui/components/overlays/popover'
import { useControllableState } from '@justanarthur/modo-ui/lib/use-controllable-state'
import { type IconName, useIcon } from '../../../lib/icons'

interface ChapterNavItem {
  /** The id of its `ChapterNav.Break`. */
  id: string
  /** The chapter's title. */
  title: string
  /** A short line under the title: when it started, how many turns. */
  detail?: string
}

interface ChapterBreakProps {
  /** The chapter's title, also its entry in the chapter list. */
  title: string
  /** The anchor id the chapter list jumps to. */
  id: string
}

/** A chapter break: a hairline with the chapter's title. */
function ChapterBreak({ title, id }: ChapterBreakProps) {
  return (
    <div id={id} className="flex scroll-mt-4 items-center gap-3 pt-2">
      <span className="shrink-0 text-modo-caption weight-modo-medium text-modo-muted-foreground">{title}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-modo-border" />
    </div>
  )
}

interface ChapterNavProps {
  /** The chapters, in order. */
  chapters: ChapterNavItem[]
  /** The current chapter's id. Defaults to the last chapter. */
  defaultValue?: string
  /** Called with a chapter id when one is picked. */
  onValueChange?: (id: string) => void
  /** The button's accessible name and the list's title. Defaults to `'Chapters'`. */
  label?: string
  /** The button's glyph. Defaults to `'list-tree'`. */
  icon?: IconName
}

/**
 * The chapters of a long conversation, one press away.
 *
 * A ghost icon button opens a Popover listing the chapters, numbered, each
 * with a short line under its title; the current one is checked. Picking a
 * chapter scrolls its `ChapterNav.Break` (a hairline with the title, placed
 * in the conversation) to the top of the view. Any element with a chapter's
 * `id` works as its break: `label` and `icon` make it another outline (a
 * transcript's own prompts).
 *
 * Statics:
 * - `ChapterNav.Break` — the titled hairline a chapter starts with: `title`, `id`.
 *
 * @example {@include ./examples.mdx}
 */
/**
 * Scrolls the break to the top, then again once the turns around it have
 * laid out: in a transcript an off-screen turn holds a guessed height until
 * it shows, so the first scroll can land a little off.
 */
function align(target: HTMLElement, frames: number) {
  target.scrollIntoView({ block: 'start' })
  if (frames > 0) requestAnimationFrame(() => align(target, frames - 1))
}

const ChapterNav = Object.assign(
  function ChapterNav({
    chapters,
    defaultValue,
    onValueChange,
    label = 'Chapters',
    icon = 'list-tree',
  }: ChapterNavProps) {
    const [current, setCurrent] = useControllableState<string>(
      undefined,
      defaultValue ?? chapters[chapters.length - 1]?.id ?? '',
      onValueChange,
    )
    const Icon = useIcon(icon)

    const pick = (id: string) => {
      setCurrent(id)
      const target = document.getElementById(id)
      if (target) align(target, 2)
    }

    return (
      <Popover>
        <Popover.Trigger
          render={
            <Button variant="ghost" size="icon-compact" aria-label={label}>
              <Icon />
            </Button>
          }
        />
        <Popover.Content side="bottom" align="end" sideOffset={8} className={LIST_POPOVER}>
          <List.Section title={label}>
            <ChoiceList
              label={label}
              value={current}
              onValueChange={pick}
              options={chapters.map((chapter, i) => ({
                value: chapter.id,
                label: chapter.title,
                content: (
                  <span className="flex min-w-0 flex-1 gap-2">
                    <span className="w-4 shrink-0 text-right text-modo-caption tabular-nums text-modo-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-modo-body text-modo-foreground">{chapter.title}</span>
                      {chapter.detail && (
                        <span className="truncate text-modo-caption text-modo-muted-foreground">{chapter.detail}</span>
                      )}
                    </span>
                  </span>
                ),
              }))}
            />
          </List.Section>
        </Popover.Content>
      </Popover>
    )
  },
  { Break: ChapterBreak },
)

export type { ChapterBreakProps, ChapterNavItem, ChapterNavProps }
export { ChapterBreak, ChapterNav }

export default ChapterNav
