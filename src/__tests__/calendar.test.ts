import { describe, it, expect } from 'vitest'
import { googleCalendarUrl, generateIcs } from '@/lib/calendar'

// Fixed reference time so assertions don't drift
const ISO = '2025-09-15T14:00:00.000Z'
const START_FMT = '20250915T140000Z'
const END_1H_FMT = '20250915T150000Z'   // +60 min default
const END_90M_FMT = '20250915T153000Z'  // +90 min custom

// ─── googleCalendarUrl ────────────────────────────────────────────────────────

describe('googleCalendarUrl', () => {
  it('points to Google Calendar', () => {
    const url = googleCalendarUrl({ title: 'Test', startIso: ISO })
    expect(url).toMatch(/^https:\/\/calendar\.google\.com\/calendar\/render/)
  })

  it('sets action=TEMPLATE', () => {
    const url = googleCalendarUrl({ title: 'Test', startIso: ISO })
    expect(url).toContain('action=TEMPLATE')
  })

  it('encodes the event title', () => {
    const url = googleCalendarUrl({ title: 'How I learned English fast', startIso: ISO })
    // URLSearchParams encodes spaces as '+', not '%20' — parse via URL to decode properly
    const params = new URL(url).searchParams
    expect(params.get('text')).toBe('How I learned English fast')
  })

  it('sets the correct start and end dates (default 60 min)', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO })
    expect(url).toContain(START_FMT)
    expect(url).toContain(END_1H_FMT)
  })

  it('respects custom durationMinutes', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO, durationMinutes: 90 })
    expect(url).toContain(START_FMT)
    expect(url).toContain(END_90M_FMT)
  })

  it('includes location when provided', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO, location: 'Victoria Park' })
    const params = new URL(url).searchParams
    expect(params.get('location')).toBe('Victoria Park')
  })

  it('omits location param when not provided', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO })
    expect(url).not.toContain('location=')
  })

  it('includes description when provided', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO, description: 'My story' })
    const params = new URL(url).searchParams
    expect(params.get('details')).toBe('My story')
  })

  it('omits details param when description is null', () => {
    const url = googleCalendarUrl({ title: 'T', startIso: ISO, description: null })
    expect(url).not.toContain('details=')
  })

  it('handles special characters in title', () => {
    const url = googleCalendarUrl({ title: 'How I earn €3k/month', startIso: ISO })
    // Should not throw and must produce a valid URL
    expect(() => new URL(url)).not.toThrow()
  })
})

// ─── generateIcs ─────────────────────────────────────────────────────────────

describe('generateIcs', () => {
  it('wraps content in VCALENDAR', () => {
    const ics = generateIcs({ title: 'Test', startIso: ISO })
    expect(ics).toContain('BEGIN:VCALENDAR')
    expect(ics).toContain('END:VCALENDAR')
  })

  it('wraps event in VEVENT', () => {
    const ics = generateIcs({ title: 'Test', startIso: ISO })
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('END:VEVENT')
  })

  it('sets VERSION:2.0', () => {
    expect(generateIcs({ title: 'T', startIso: ISO })).toContain('VERSION:2.0')
  })

  it('sets correct DTSTART', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).toContain(`DTSTART:${START_FMT}`)
  })

  it('sets correct DTEND at default 60 min', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).toContain(`DTEND:${END_1H_FMT}`)
  })

  it('respects custom durationMinutes', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, durationMinutes: 90 })
    expect(ics).toContain(`DTEND:${END_90M_FMT}`)
  })

  it('sets SUMMARY from title', () => {
    const ics = generateIcs({ title: 'Career switch Q&A', startIso: ISO })
    expect(ics).toContain('SUMMARY:Career switch Q&A')
  })

  it('sets DESCRIPTION when provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, description: 'My story' })
    expect(ics).toContain('DESCRIPTION:My story')
  })

  it('omits DESCRIPTION when not provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).not.toContain('DESCRIPTION:')
  })

  it('omits DESCRIPTION when null', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, description: null })
    expect(ics).not.toContain('DESCRIPTION:')
  })

  it('sets LOCATION when provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, location: 'Victoria Park' })
    expect(ics).toContain('LOCATION:Victoria Park')
  })

  it('omits LOCATION when not provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).not.toContain('LOCATION:')
  })

  it('sets URL when eventUrl provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, eventUrl: 'https://joinme.app/events/123' })
    expect(ics).toContain('URL:https://joinme.app/events/123')
  })

  it('omits URL when not provided', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).not.toContain('URL:')
  })

  it('uses CRLF line endings as required by RFC 5545', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).toContain('\r\n')
    // Every line ending should be \r\n, not bare \n
    const bareNewlines = ics.replace(/\r\n/g, '').includes('\n')
    expect(bareNewlines).toBe(false)
  })

  it('escapes newlines in description', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO, description: 'Line 1\nLine 2' })
    expect(ics).toContain('DESCRIPTION:Line 1\\nLine 2')
  })

  it('includes a UID field', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).toMatch(/UID:.+@joinme/)
  })

  it('includes a DTSTAMP field', () => {
    const ics = generateIcs({ title: 'T', startIso: ISO })
    expect(ics).toMatch(/DTSTAMP:\d{8}T\d{6}Z/)
  })
})
