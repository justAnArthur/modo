/*!
 * Local addition: use cases as a stack of cards, each sliding over the last as the page scrolls.
 */

'use client'

import { useReduceMotion } from '@justanarthur/modo-ui/lib/reduced-motion'
import { cn } from '@justanarthur/modo-ui/lib/utils'
import { Children, type ReactNode, type RefObject, useEffect, useRef } from 'react'

interface CaseStackProps {
  /** The cards, usually `CaseCard`s, in reading order. */
  children: ReactNode
  /** The element that scrolls the stack, when it is not the window: a panel, a docs frame. */
  scrollRoot?: RefObject<HTMLElement | null>
  /** Labels the list for assistive tech. Defaults to `"Use cases"`. */
  label?: string
  /** Classes for the list. */
  className?: string
}

/** Each card's cover, from 0 (open) to 1 (the next one lies over it), as `--case-covered`. */
function useCovering(
  list: RefObject<HTMLOListElement | null>,
  scrollRoot: RefObject<HTMLElement | null> | undefined,
  active: boolean,
) {
  useEffect(() => {
    const cards = [...(list.current?.children ?? [])] as HTMLElement[]
    if (!active || cards.length < 2) return
    const wide = matchMedia('(min-width: 1024px)')
    const scroller: HTMLElement | Window = scrollRoot?.current ?? window
    let frame = 0
    const measure = () => {
      frame = 0
      for (const [index, card] of cards.entries()) {
        const next = cards[index + 1]
        const gap = next ? next.getBoundingClientRect().top - card.getBoundingClientRect().top : card.offsetHeight
        const covered = wide.matches ? Math.min(1, Math.max(0, 1 - gap / card.offsetHeight)) : 0
        card.style.setProperty('--case-covered', covered.toFixed(3))
      }
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(measure)
    }
    // Cards change height as their work loads or their column narrows; the window may not resize at all.
    const resized = new ResizeObserver(schedule)
    for (const card of cards) resized.observe(card)
    measure()
    scroller.addEventListener('scroll', schedule, { passive: true })
    wide.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      scroller.removeEventListener('scroll', schedule)
      wide.removeEventListener('change', schedule)
    }
  }, [list, scrollRoot, active])
}

const OFFSET = ['lg:top-6', 'lg:top-9', 'lg:top-12', 'lg:top-15', 'lg:top-18', 'lg:top-21']

/**
 * Use cases as a stack: on a wide screen each card sticks a little lower than
 * the last, so the next one slides up over it and the covered ones settle
 * back, a little smaller.
 *
 * Only the cards' scale moves, read from the scroll on each frame and again
 * whenever a card changes size; inside a panel that scrolls on its own, pass
 * it as `scrollRoot`. Under
 * reduced motion, or below 1024px, the cards are a plain list. The cards stay
 * in document order for a screen reader and keep their own heights.
 *
 * @example {@include ./examples.mdx}
 */
export default function CaseStack({ children, scrollRoot, label = 'Use cases', className }: CaseStackProps) {
  const list = useRef<HTMLOListElement>(null)
  const reduce = useReduceMotion()
  useCovering(list, scrollRoot, !reduce)
  return (
    <ol aria-label={label} className={cn('m-0 grid list-none gap-6 p-0 lg:gap-[14vh]', className)}>
      {Children.map(children, (child, index) => (
        <li
          className={cn(
            'origin-top lg:sticky',
            OFFSET[Math.min(index, OFFSET.length - 1)],
            !reduce && 'lg:scale-[calc(1-var(--case-covered,0)*0.05)]',
          )}
        >
          {child}
        </li>
      ))}
    </ol>
  )
}

export type { CaseStackProps }
export { CaseStack }
