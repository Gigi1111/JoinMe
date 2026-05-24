import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import EventCard from '@/components/EventCard'
import type { Event } from '@/lib/types'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select('*, creator:users!events_creator_id_fkey(id, name, email), rsvp_count:rsvps(count)')
    .gte('datetime', new Date().toISOString())
    .order('datetime', { ascending: true })
    .limit(6)

  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-b from-rose-50 to-white py-20 px-4 text-center">
        <h1 className="text-4xl sm:text-5xl font-semibold text-stone-800 mb-4 leading-tight">
          Learn from women<br />who've been there.
        </h1>
        <p className="text-stone-500 max-w-md mx-auto mb-8 text-lg">
          Live events where women share what actually worked — career switches, language breakthroughs, money lessons, and more. Free to attend. Community-powered.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/events" className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-xl font-medium transition">
            Browse events
          </Link>
          <Link href="/events/new" className="border border-stone-300 hover:border-rose-400 text-stone-700 px-6 py-3 rounded-xl font-medium transition">
            Post an event
          </Link>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-stone-800">Upcoming events</h2>
          <Link href="/events" className="text-sm text-rose-500 hover:underline">See all</Link>
        </div>

        {events && events.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {events.map(e => <EventCard key={e.id} event={e as unknown as Event} />)}
          </div>
        ) : (
          <div className="text-center py-12 text-stone-400">
            <p className="mb-3">No events yet — be the first.</p>
            <Link href="/events/new" className="text-rose-500 hover:underline text-sm">Post an event</Link>
          </div>
        )}
      </section>

      {/* Feature tiles */}
      <section className="max-w-4xl mx-auto px-4 pb-16 grid sm:grid-cols-2 gap-4">
        <Link href="/sessions" className="bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-2xl p-6 transition">
          <p className="text-2xl mb-3">💬</p>
          <h3 className="font-semibold text-stone-800 mb-1">Story Sessions</h3>
          <p className="text-sm text-stone-500">Real journeys from real women — switching careers, learning languages, building from scratch.</p>
        </Link>
        <Link href="/careers" className="bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-2xl p-6 transition">
          <p className="text-2xl mb-3">🤝</p>
          <h3 className="font-semibold text-stone-800 mb-1">Career & Skills</h3>
          <p className="text-sm text-stone-500">CV reviews, mock interviews, freelance rates, negotiation — knowledge shared freely.</p>
        </Link>
      </section>
    </main>
  )
}
