import { describe, expect, test } from 'bun:test'
import { animate as motionAnimate, motionValue } from 'motion/react'
import { animate } from '../lib/animate'
import { spring, springEnter } from '../lib/springs'

// lib/animate must move a value exactly as motion's `animate` does: the same
// spring tiers, exit tweens and defaults, sampled every frame.
const transitions = {
  'fast enter': springEnter(spring.fast),
  'moderate enter': springEnter(spring.moderate),
  'slow enter': springEnter(spring.slow),
  'goo enter': springEnter(spring.goo),
  'fast exit': spring.fast.exit,
  'slow exit': spring.slow.exit,
  'goo exit': spring.goo.exit,
  'tween easeIn': { duration: 0.12, ease: 'easeIn' as const },
  'tier with its exit': spring.moderate,
}

interface Tickable {
  time: number
  tick(timestamp: number): void
}

describe('animate', () => {
  for (const [name, transition] of Object.entries(transitions)) {
    test(name, () => {
      const theirs = motionValue(0)
      const ours = motionValue(0)
      const a = motionAnimate(theirs, 120, transition)
      const b = animate(ours, 120, transition)
      a.pause()
      b.pause()
      // Paused, each frame is a seek plus a tick (bun has no frame loop).
      const engines = [
        (a as unknown as { animations: { _animation: Tickable }[] }).animations[0]!._animation,
        b as unknown as Tickable,
      ]
      let moved = false
      for (let ms = 0; ms <= 1000; ms += 1000 / 60) {
        for (const engine of engines) {
          engine.time = ms / 1000
          engine.tick(0)
        }
        expect(ours.get()).toBeCloseTo(theirs.get(), 9)
        moved ||= ours.get() > 0 && ours.get() < 120
      }
      expect(moved).toBe(true)
      expect(ours.get()).toBe(120)
    })
  }

  test('a value already at its target lands at once', () => {
    const value = motionValue(5)
    const updates: number[] = []
    animate(value, 5, { ...springEnter(spring.fast), onUpdate: v => updates.push(v) })
    expect(updates).toEqual([5])
  })

  test('a number animates from itself', () => {
    const values: number[] = []
    const controls = animate(4, 10, { ...spring.fast.exit, onUpdate: v => values.push(v) })
    controls.pause()
    controls.time = 0.03
    ;(controls as unknown as Tickable).tick(0)
    expect(values.at(-1)).toBeGreaterThan(4)
    expect(values.at(-1)).toBeLessThan(10)
  })
})
