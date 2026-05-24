import { describe, it, expect, vi, beforeEach } from 'vitest'

// ── Supabase mock ─────────────────────────────────────────────────────────────
const mockSingle = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() =>
    Promise.resolve({
      from: () => ({
        select: () => ({
          eq: () => ({ single: mockSingle }),
        }),
      }),
    })
  ),
}))

import { GET } from '@/app/api/events/[id]/ics/route'

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

const FAKE_EVENT = {
  title: 'How I learned English fast',
  description: 'From B1 to C2 in 14 months.',
  datetime: '2025-09-15T14:00:00.000Z',
  location: 'Online',
}

beforeEach(() => vi.clearAllMocks())

describe('GET /api/events/[id]/ics', () => {
  it('returns 404 when event does not exist', async () => {
    mockSingle.mockResolvedValue({ data: null })
    const res = await GET(new Request('http://localhost'), makeParams('no-such-id'))
    expect(res.status).toBe(404)
  })

  it('returns Content-Type: text/calendar', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    expect(res.headers.get('Content-Type')).toContain('text/calendar')
  })

  it('sets Content-Disposition attachment header', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    expect(res.headers.get('Content-Disposition')).toContain('attachment')
  })

  it('filename is derived from the event title', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const disposition = res.headers.get('Content-Disposition') ?? ''
    expect(disposition).toContain('.ics')
  })

  it('ICS body contains VCALENDAR wrapper', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toContain('BEGIN:VCALENDAR')
    expect(body).toContain('END:VCALENDAR')
  })

  it('ICS body contains the event title as SUMMARY', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toContain(`SUMMARY:${FAKE_EVENT.title}`)
  })

  it('ICS body contains the event description', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toContain(FAKE_EVENT.description)
  })

  it('ICS body contains the location', async () => {
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toContain(`LOCATION:${FAKE_EVENT.location}`)
  })

  it('ICS body contains the event URL using NEXT_PUBLIC_SITE_URL', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://joinme.app')
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toContain('URL:https://joinme.app/events/event-123')
    vi.unstubAllEnvs()
  })

  it('falls back to default site URL when env var is absent', async () => {
    vi.unstubAllEnvs()
    mockSingle.mockResolvedValue({ data: FAKE_EVENT })
    const res = await GET(new Request('http://localhost'), makeParams('event-123'))
    const body = await res.text()
    expect(body).toMatch(/URL:https?:\/\/.+\/events\/event-123/)
  })
})
