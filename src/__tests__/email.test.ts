import { describe, it, expect, vi, beforeEach } from 'vitest'

// ── Mock Resend before importing the module under test ──────────────────────
// vi.hoisted ensures mockSend is available inside the vi.mock factory (which is hoisted to top)
const mockSend = vi.hoisted(() =>
  vi.fn().mockResolvedValue({ data: { id: 'email-id' }, error: null })
)
vi.mock('resend', () => ({
  Resend: function MockResend() {
    return { emails: { send: mockSend } }
  },
}))

// ── Mock calendar helpers so URL output is deterministic ────────────────────
vi.mock('@/lib/calendar', () => ({
  googleCalendarUrl: vi.fn(() => 'https://calendar.google.com/mock-gcal'),
}))

import { sendRsvpEmail } from '@/lib/email'

const BASE_EVENT = {
  id: 'event-123',
  title: 'How I switched from designer to web dev',
  datetime: '2025-09-15T14:00:00.000Z',
  location: 'Online',
  type: 'online',
  description: 'My honest journey over 8 months.',
}

const BASE_PARAMS = {
  to: 'attendee@example.com',
  userName: 'Amara Johnson',
  event: BASE_EVENT,
  siteUrl: 'https://joinme.app',
}

describe('sendRsvpEmail — confirmed RSVP', () => {
  beforeEach(() => mockSend.mockClear())

  it('calls resend.emails.send once', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('sends to the correct recipient', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    expect(mockSend.mock.calls[0][0].to).toBe('attendee@example.com')
  })

  it('subject contains "in" and the event title', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const subject: string = mockSend.mock.calls[0][0].subject
    expect(subject.toLowerCase()).toContain("you're in")
    expect(subject).toContain(BASE_EVENT.title)
  })

  it('HTML contains the event title', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).toContain(BASE_EVENT.title)
  })

  it('HTML greets the user by first name', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).toContain('Amara')
  })

  it('HTML includes the Google Calendar link', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).toContain('https://calendar.google.com/mock-gcal')
  })

  it('HTML includes the ICS download link', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).toContain('/api/events/event-123/ics')
  })

  it('HTML includes a link to the event page', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).toContain('https://joinme.app/events/event-123')
  })

  it('HTML does not contain the waitlist message', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html.toLowerCase()).not.toContain('waitlist')
  })
})

describe('sendRsvpEmail — waitlist RSVP', () => {
  beforeEach(() => mockSend.mockClear())

  it('subject contains "waitlist" and the event title', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'waitlist' })
    const subject: string = mockSend.mock.calls[0][0].subject
    expect(subject.toLowerCase()).toContain('waitlist')
    expect(subject).toContain(BASE_EVENT.title)
  })

  it('HTML does NOT contain Google Calendar link', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'waitlist' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).not.toContain('https://calendar.google.com/mock-gcal')
  })

  it('HTML does NOT contain ICS link', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'waitlist' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html).not.toContain('/ics')
  })

  it('HTML contains a waitlist-specific message', async () => {
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'waitlist' })
    const html: string = mockSend.mock.calls[0][0].html
    expect(html.toLowerCase()).toMatch(/waitlist|spot opens/)
  })
})

describe('sendRsvpEmail — sender address', () => {
  beforeEach(() => mockSend.mockClear())

  it('uses EMAIL_FROM env var when set', async () => {
    vi.stubEnv('EMAIL_FROM', 'Custom <custom@example.com>')
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    expect(mockSend.mock.calls[0][0].from).toBe('Custom <custom@example.com>')
    vi.unstubAllEnvs()
  })

  it('falls back to default address when EMAIL_FROM is not set', async () => {
    vi.unstubAllEnvs()
    await sendRsvpEmail({ ...BASE_PARAMS, status: 'confirmed' })
    expect(mockSend.mock.calls[0][0].from).toBeTruthy()
  })
})
