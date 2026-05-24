import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CalendarModal from '@/app/events/[id]/CalendarModal'

vi.mock('@/lib/calendar', () => ({
  googleCalendarUrl: vi.fn(() => 'https://calendar.google.com/mock'),
}))

const MOCK_EVENT = {
  id: 'event-abc',
  title: 'How I negotiated a 40% raise',
  datetime: '2025-09-15T14:00:00.000Z',
  location: 'Zoom — link sent after RSVP',
  type: 'online',
  description: 'Real numbers, real scripts.',
}

describe('CalendarModal', () => {
  let onClose: ReturnType<typeof vi.fn>

  beforeEach(() => {
    onClose = vi.fn()
  })

  it('renders the event title', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    expect(screen.getByText(MOCK_EVENT.title)).toBeInTheDocument()
  })

  it('renders the confirmation heading', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    expect(screen.getByText(/you're in/i)).toBeInTheDocument()
  })

  it('renders the formatted date', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    // Should show some date text — exact format depends on locale
    expect(screen.getByText(/september|sept|15/i)).toBeInTheDocument()
  })

  it('renders the event location', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    expect(screen.getByText(/online/i)).toBeInTheDocument()
  })

  it('Google Calendar link points to the mocked URL', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    const gcalLink = screen.getByRole('link', { name: /google calendar/i })
    expect(gcalLink).toHaveAttribute('href', 'https://calendar.google.com/mock')
  })

  it('Google Calendar link opens in a new tab', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    const gcalLink = screen.getByRole('link', { name: /google calendar/i })
    expect(gcalLink).toHaveAttribute('target', '_blank')
  })

  it('Apple/Outlook link points to the ICS endpoint', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    const icsLink = screen.getByRole('link', { name: /apple.*outlook|outlook.*apple/i })
    expect(icsLink).toHaveAttribute('href', '/api/events/event-abc/ics')
  })

  it('Save confirmation button opens the ticket page in a new tab', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    fireEvent.click(screen.getByText(/save confirmation/i))
    expect(openSpy).toHaveBeenCalledWith('/events/event-abc/ticket', '_blank')
    openSpy.mockRestore()
  })

  it('X button calls onClose', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    // The X button is the close SVG button — find by its position near the title
    const buttons = screen.getAllByRole('button')
    const closeButton = buttons.find(b => !b.textContent?.trim())
    fireEvent.click(closeButton!)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('clicking the backdrop calls onClose', () => {
    render(<CalendarModal event={MOCK_EVENT} onClose={onClose} />)
    // The backdrop is the first div with the onClick handler — find by its bg class
    const backdrop = document.querySelector('.backdrop-blur-sm')
    fireEvent.click(backdrop!)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('IRL events show the location string in the chip', () => {
    const irlEvent = { ...MOCK_EVENT, type: 'IRL', location: 'Victoria Park, London' }
    render(<CalendarModal event={irlEvent} onClose={onClose} />)
    expect(screen.getByText(/Victoria Park/)).toBeInTheDocument()
  })
})
