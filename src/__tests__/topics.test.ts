import { describe, it, expect } from 'vitest'
import { TOPIC_COLORS } from '@/lib/topics'

const PHASE1_TOPICS = ['story', 'career', 'tech', 'language', 'money', 'mindset', 'other'] as const
const OLD_TOPICS = ['session', 'wellness', 'creative', 'social']

describe('TOPIC_COLORS', () => {
  it('contains exactly the Phase 1 topic set', () => {
    const keys = Object.keys(TOPIC_COLORS)
    expect(keys.sort()).toEqual([...PHASE1_TOPICS].sort())
  })

  it('does not contain any legacy topics', () => {
    for (const old of OLD_TOPICS) {
      expect(TOPIC_COLORS).not.toHaveProperty(old)
    }
  })

  it('every topic has both pill and badge color classes', () => {
    for (const topic of PHASE1_TOPICS) {
      const colors = TOPIC_COLORS[topic]
      expect(colors, `${topic} missing colors`).toBeDefined()
      expect(colors.pill, `${topic}.pill is empty`).toBeTruthy()
      expect(colors.badge, `${topic}.badge is empty`).toBeTruthy()
    }
  })

  it('pill classes include text-white for readability', () => {
    for (const topic of PHASE1_TOPICS) {
      expect(TOPIC_COLORS[topic].pill, `${topic} pill missing text-white`).toContain('text-white')
    }
  })
})
