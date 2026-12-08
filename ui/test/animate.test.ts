import { afterEach, describe, expect, test } from 'bun:test'
import {
  frameData,
  frameSteps,
  MotionGlobalConfig,
  animate as motionAnimate,
  motionValue,
  type ValueAnimationTransition,
} from 'motion/react'
import { animate } from '../lib/animate'
import { spring, springEnter } from '../lib/springs'

// lib/animate must move a value exactly as motion's `animate` does, defaults
// and global switches included, sampled every frame.
const transitions: Record<string, ValueAnimationTransition<number>> = {
  'fast enter': springEnter(spring.fast),
  'moderate enter': springEnter(spring.moderate),
  'slow enter': springEnter(spring.slow),
  'goo enter': springEnter(spring.goo),
  'fast exit': spring.fast.exit,
  'slow exit': spring.slow.exit,
  'goo exit': spring.goo.exit,
  'tween easeIn': { duration: 0.12, ease: 'easeIn' },
  'tier with its exit': spring.moderate,
  'no transition (motion defaults)': {},
  delay: { duration: 0.1, delay: 0.05 },
}

interface Tickable {
  time: number
  tick(timestamp: number): void
}

const engine = (animation: unknown) =>
  (animation as { animations: { _animation: Tickable }[] }).animations[0]!._animation

// bun runs no frame loop: flush motion's scheduled work by hand
const flush = () => {
  for (const step of Object.values(frameSteps)) step.process(frameData)
}

afterEach(() => {
  MotionGlobalConfig.skipAnimations = false
  MotionGlobalConfig.instantAnimations = false
})

describe('animate', () => {
  for (const [name, transition] of Object.entries(transitions)) {
    test(name, () => {
      const theirs = motionValue(0)
      const ours = motionValue(0)
      const a = motionAnimate(theirs, 120, transition)
      const b = animate(ours, 120, transition)
      a.pause()
      b.pause()
      let moved = false
      for (let ms = 0; ms <= 1500; ms += 1000 / 60) {
        for (const e of [engine(a), engine(b)]) {
          e.time = ms / 1000
          e.tick(0)
        }
        expect(ours.get()).toBe(theirs.get())
        moved ||= ours.get() > 0 && ours.get() < 120
      }
      expect(moved).toBe(true)
      expect(ours.get()).toBe(120)
    })
  }

  const instant: Record<string, () => ValueAnimationTransition<number>> = {
    'type false': () => ({ type: false }),
    'duration 0': () => ({ duration: 0 }),
    'already there': () => ({ ...springEnter(spring.fast) }),
    skipAnimations: () => {
      MotionGlobalConfig.skipAnimations = true
      return springEnter(spring.slow)
    },
    instantAnimations: () => {
      MotionGlobalConfig.instantAnimations = true
      return springEnter(spring.slow)
    },
  }
  for (const [name, transition] of Object.entries(instant)) {
    test(`${name} lands like motion's`, async () => {
      const options = transition()
      const to = name === 'already there' ? 5 : 120
      const log: string[] = []
      const theirs = motionValue(5)
      const ours = motionValue(5)
      const a = motionAnimate(theirs, to, {
        ...options,
        onUpdate: v => log.push(`theirs ${v}`),
        onComplete: () => log.push('theirs done'),
      })
      const b = animate(ours, to, {
        ...options,
        onUpdate: v => log.push(`ours ${v}`),
        onComplete: () => log.push('ours done'),
      })
      flush()
      await Promise.all([a.finished, b.finished])
      await Promise.resolve()
      expect(ours.get()).toBe(theirs.get())
      const pick = (who: string) => log.filter(l => l.startsWith(who)).map(l => l.slice(who.length))
      expect(pick('ours')).toEqual(pick('theirs'))
      expect(pick('ours')).toContain(' done')
      expect(ours.get()).toBe(to)
    })
  }
})
