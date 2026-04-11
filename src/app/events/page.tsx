import { createClient } from '@/lib/supabase/server'
import EventCard from '@/components/EventCard'
import Link from 'next/link'
import type { Event, EventType, Topic } from '@/lib/types'

interface SearchParams {
  type?: EventType
  topic?: Topic
  when?: 'today' | 'week'
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('events')
    .select('*, creator:users(id, name, email), rsvp_count:rsvps(count)')
    .order('datetime', { ascending: true })
    .gte('datetime', new Date().toISOString())

  if (params.type) query = query.eq('type', params.type)
  if (params.topic) query = query.eq('topic', params.topic)
  if (params.when === 'today') {
    const end = new Date(); end.setHours(23, 59, 59)
    query = query.lte('datetime', end.toISOString())
  } else if (params.when === 'week') {
    const end = new Date(); end.setDate(end.getDate() + 7)
    query = query.lte('datetime', end.toISOString())
  }

  const { data: events } = await query

  const topics: Topic[] = ['tech', 'career', 'wellness', 'creative', 'social', 'session', 'other']

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-stone-800">Events</h1>
        <Link href="/events/new" className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition">
          + Post event
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6 text-sm">
        <FilterLink href="/events" label="All" active={!params.type && !params.when && !params.topic} />
        <FilterLink href="/events?type=IRL" label="IRL" active={params.type === 'IRL'} />
        <FilterLink href="/events?type=online" label="Online" active={params.type === 'online'} />
        <FilterLink href="/events?when=today" label="Today" active={params.when === 'today'} />
        <FilterLink href="/events?when=week" label="This week" active={params.when === 'week'} />
        {topics.map(t => (
          <FilterLink key={t} href={`/events?topic=${t}`} label={t} active={params.topic === t} />
        ))}
      </div>

      {events && events.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {events.map(event => (
            <EventCard key={event.id} event={event as unknown as Event} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-stone-400">
          <p className="text-lg mb-2">No events yet</p>
          <Link href="/events/new" className="text-rose-500 hover:underline text-sm">Be the first to post one</Link>
        </div>
      )}
    </main>
  )
}

function FilterLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-3 py-1.5 rounded-full border transition capitalize ${
        active
          ? 'bg-rose-500 text-white border-rose-500'
          : 'border-stone-300 text-stone-600 hover:border-rose-400'
      }`}
    >
      {label}
    </Link>
  )
}
