import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// ── Supabase mock ─────────────────────────────────────────────────────────────
const mockGetUser = vi.fn()
const mockDelete = vi.fn()
const mockInsert = vi.fn()
const mockSingle = vi.fn()
const mockHeadEq = vi.fn()

// We need `from` to return different chain shapes on consecutive calls.
// Stored as a queue so each call can return a distinct mock chain.
let fromQueue: Array<() => unknown> = []

const mockFrom = vi.fn(() => {
  const next = fromQueue.shift()
  return next ? next() : {}
})

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      auth: { getUser: mockGetUser },
      from: mockFrom,
    })
  ),
}))

// ── Email mock (fire-and-forget — should not affect responses) ────────────────
const mockSendRsvpEmail = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))
vi.mock('@/lib/email', () => ({ sendRsvpEmail: mockSendRsvpEmail }))

import { POST } from '@/app/api/rsvp/route'

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/rsvp', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

const FAKE_USER = { id: 'user-1', email: 'user@example.com' }

const FAKE_EVENT = {
  id: 'event-123',
  title: 'Career pivot Q&A',
  datetime: '2025-09-15T14:00:00.000Z',
  location: 'Online',
  type: 'online',
  description: null,
  capacity: null,
}

beforeEach(() => {
  vi.clearAllMocks()
  fromQueue = []
})

// ── Integration tests ─────────────────────────────────────────────────────────

describe('POST /api/rsvp — authentication', () => {
  it('returns 401 when user is not authenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const res = await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.error).toBeTruthy()
  })
})

describe('POST /api/rsvp — cancel', () => {
  it('deletes the RSVP and returns status null', async () => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })
    const mockDeleteChain = { eq: vi.fn().mockReturnThis(), error: null }
    mockDeleteChain.eq.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) })
    fromQueue.push(() => ({ delete: () => mockDeleteChain }))

    const res = await POST(makeRequest({ eventId: 'event-123', action: 'cancel' }))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBeNull()
  })
})

describe('POST /api/rsvp — join (event not full)', () => {
  beforeEach(() => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })

    // First from('events') call → returns event with no capacity
    fromQueue.push(() => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: FAKE_EVENT }) }) }),
    }))

    // Second from('rsvps') call → count = 0
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({
          eq: () => Promise.resolve({ count: 0 }),
        }),
      }),
    }))

    // Third from('rsvps') call → insert
    fromQueue.push(() => ({
      insert: () => Promise.resolve({ error: null }),
    }))
  })

  it('returns confirmed status', async () => {
    const res = await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('confirmed')
  })
})

describe('POST /api/rsvp — join (event full)', () => {
  const FULL_EVENT = { ...FAKE_EVENT, capacity: 10 }

  beforeEach(() => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })

    // from('events') → event with capacity 10
    fromQueue.push(() => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: FULL_EVENT }) }) }),
    }))

    // from('rsvps') → count = 10 (full)
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({
          eq: () => Promise.resolve({ count: 10 }),
        }),
      }),
    }))

    // from('rsvps') → insert waitlist
    fromQueue.push(() => ({
      insert: () => Promise.resolve({ error: null }),
    }))
  })

  it('returns waitlist status when event is full', async () => {
    const res = await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('waitlist')
  })
})

describe('POST /api/rsvp — event not found', () => {
  it('returns 404', async () => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })

    fromQueue.push(() => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null }) }) }),
    }))
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({ eq: () => Promise.resolve({ count: 0 }) }),
      }),
    }))

    const res = await POST(makeRequest({ eventId: 'nonexistent', action: 'join' }))
    expect(res.status).toBe(404)
  })
})

describe('POST /api/rsvp — insert error', () => {
  it('returns 400 on Supabase insert failure', async () => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })

    fromQueue.push(() => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: FAKE_EVENT }) }) }),
    }))
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({ eq: () => Promise.resolve({ count: 0 }) }),
      }),
    }))
    fromQueue.push(() => ({
      insert: () => Promise.resolve({ error: { message: 'duplicate key' } }),
    }))

    const res = await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toContain('duplicate key')
  })
})

describe('POST /api/rsvp — email behaviour', () => {
  beforeEach(() => {
    mockGetUser.mockResolvedValue({ data: { user: FAKE_USER } })

    fromQueue.push(() => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: FAKE_EVENT }) }) }),
    }))
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({ eq: () => Promise.resolve({ count: 0 }) }),
      }),
    }))
    fromQueue.push(() => ({
      insert: () => Promise.resolve({ error: null }),
    }))
    // from('users') for profile lookup
    fromQueue.push(() => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: { name: 'Amara', email: 'user@example.com' } }),
        }),
      }),
    }))
  })

  it('calls sendRsvpEmail when RESEND_API_KEY is set', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test_key')
    await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    // fire-and-forget — give it a tick to fire
    await new Promise(r => setTimeout(r, 0))
    expect(mockSendRsvpEmail).toHaveBeenCalled()
    vi.unstubAllEnvs()
  })

  it('does not call sendRsvpEmail when RESEND_API_KEY is absent', async () => {
    vi.unstubAllEnvs()
    await POST(makeRequest({ eventId: 'event-123', action: 'join' }))
    await new Promise(r => setTimeout(r, 0))
    expect(mockSendRsvpEmail).not.toHaveBeenCalled()
  })
})
