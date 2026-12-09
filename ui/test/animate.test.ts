import { afterEach, beforeAll, describe, expect, test } from 'bun:test'
import {
  frameData,
  frameSteps,
  MotionGlobalConfig,
  animate as motionAnimate,
  motionValue,
  type ValueAnimationTransition,
} from 'motion/react'
import { animate } from '../lib/animate'
import { animationFeatures } from '../lib/motion'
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

interface Group {
  animations: Tickable[]
}

// motion's `animate` wraps its group of value animations in a Timeline (`group`); ours is the group itself.
const engine = (animation: unknown) => {
  const group = (animation as { group?: Group }).group ?? (animation as Group)
  return group.animations[0]!
}

// bun runs no frame loop: flush motion's scheduled work by hand
const flush = () => {
  for (const step of Object.values(frameSteps)) step.process(frameData)
}

afterEach(() => {
  MotionGlobalConfig.skipAnimations = false
  MotionGlobalConfig.instantAnimations = false
})

// Runs first, while the engine (lib/motion-features) has not been fetched: what
// an item started before that chunk arrived does once it is in.
describe('animate before the engine arrives', () => {
  test('holds the value, then runs as if started once the engine is in', async () => {
    expect(animationFeatures.loaded).toBeUndefined()
    const log: string[] = []
    const ours = motionValue(0)
    const running = animate(ours, 120, { ...springEnter(spring.fast), onComplete: () => log.push('running done') })
    const stopped = animate(motionValue(0), 120, { duration: 0.1, onComplete: () => log.push('stopped done') })
    stopped.stop()
    const completed = motionValue(0)
    const finishing = animate(completed, 120, { duration: 0.1, onComplete: () => log.push('completed done') })
    finishing.complete()
    const paused = animate(motionValue(0), 120, { duration: 0.1 })
    paused.pause()
    expect([running.state, stopped.state, paused.state]).toEqual(['running', 'idle', 'paused'])
    expect(ours.get()).toBe(0)

    await animationFeatures.load()
    await Promise.resolve()
    const theirs = motionValue(0)
    const a = motionAnimate(theirs, 120, springEnter(spring.fast))
    const b = (running as unknown as { animations: { animation: unknown }[] }).animations[0]!.animation
    expect(b).toBeDefined()
    a.pause()
    running.pause()
    for (let ms = 0; ms <= 1500; ms += 1000 / 60) {
      for (const e of [engine(a), engine(b)]) {
        e.time = ms / 1000
        e.tick(0)
      }
      expect(ours.get()).toBe(theirs.get())
    }
    expect(ours.get()).toBe(120)
    expect(paused.state).toBe('paused')
    // complete() before the engine arrived lands as motion's own complete() on a fresh animation does
    const theirsCompleted = motionValue(0)
    const theirsFinishing = motionAnimate(theirsCompleted, 120, {
      duration: 0.1,
      onComplete: () => log.push('theirs completed done'),
    })
    theirsFinishing.complete()
    expect(completed.get()).toBe(theirsCompleted.get())
    flush()
    await Promise.all([finishing.finished, theirsFinishing.finished])
    await Promise.resolve()
    expect(completed.get()).toBe(theirsCompleted.get())
    expect(completed.get()).toBe(120)
    expect(log).toContain('theirs completed done')
    expect(log).toContain('completed done')
    expect(log).not.toContain('stopped done')
  })
})

describe('animate', () => {
  beforeAll(() => animationFeatures.load())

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
