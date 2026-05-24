import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import EventCard from '@/components/EventCard'
import type { Event } from '@/lib/types'

// Mock next/link — renders as a plain anchor
vi.mock('next/link', () => ({
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}))

// Suppress geolocation not available in jsdom
beforeAll(() => {
  Object.defineProperty(global.navigator, 'geolocation', {
    value: undefined,
    writable: true,
  })
})

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'test-id',
    title: 'Morning Run in Hackney',
    location: 'Victoria Park, London',
    datetime: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    type: 'IRL',
    topic: 'mindset',
    creator_id: 'user-1',
    is_free: true,
    rsvp_count: 5,
    created_at: new Date().toISOString(),
    ...overrides,
  }
}

describe('EventCard', () => {
  it('renders the event title', () => {
    render(<EventCard event={makeEvent()} />)
    expect(screen.getByText('Morning Run in Hackney')).toBeInTheDocument()
  })

  it('renders the location', () => {
    render(<EventCard event={makeEvent()} />)
    expect(screen.getByText('Victoria Park, London')).toBeInTheDocument()
  })

  it('renders the topic badge', () => {
    render(<EventCard event={makeEvent({ topic: 'tech' })} />)
    expect(screen.getByText('tech')).toBeInTheDocument()
  })

  it('renders RSVP count', () => {
    render(<EventCard event={makeEvent({ rsvp_count: 12 })} />)
    expect(screen.getByText('12 going')).toBeInTheDocument()
  })

  it('renders RSVP count from object shape (Supabase aggregate)', () => {
    render(<EventCard event={makeEvent({ rsvp_count: { count: 7 } })} />)
    expect(screen.getByText('7 going')).toBeInTheDocument()
  })

  it('links to the correct event detail page', () => {
    render(<EventCard event={makeEvent({ id: 'abc-123' })} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/events/abc-123')
  })

  it('shows IRL type badge', () => {
    render(<EventCard event={makeEvent({ type: 'IRL' })} />)
    expect(screen.getByText('IRL')).toBeInTheDocument()
  })

  it('shows online type badge', () => {
    render(<EventCard event={makeEvent({ type: 'online' })} />)
    expect(screen.getByText('online')).toBeInTheDocument()
  })

  it('shows "Today" label for events today', () => {
    const todayNoon = new Date()
    todayNoon.setHours(14, 0, 0, 0)
    render(<EventCard event={makeEvent({ datetime: todayNoon.toISOString() })} />)
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('shows "Tomorrow" label for events tomorrow', () => {
    const tomorrow = new Date(Date.now() + 86400000)
    tomorrow.setHours(10, 0, 0, 0)
    render(<EventCard event={makeEvent({ datetime: tomorrow.toISOString() })} />)
    expect(screen.getByText('Tomorrow')).toBeInTheDocument()
  })

  it('shows directions button only for IRL events', () => {
    const { rerender } = render(<EventCard event={makeEvent({ type: 'IRL' })} />)
    expect(screen.getByText('Directions')).toBeInTheDocument()

    rerender(<EventCard event={makeEvent({ type: 'online' })} />)
    expect(screen.queryByText('Directions')).not.toBeInTheDocument()
  })
})
