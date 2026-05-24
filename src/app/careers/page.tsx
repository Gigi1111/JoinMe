import { createClient } from '@/lib/supabase/server'
import EventCard from '@/components/EventCard'
import Link from 'next/link'
import type { Event } from '@/lib/types'

export default async function CareersPage() {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select('*, creator:users!events_creator_id_fkey(id, name, email), rsvp_count:rsvps(count)')
    .eq('topic', 'career')
    .gte('datetime', new Date().toISOString())
    .order('datetime', { ascending: true })

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-800 mb-2">Career Co-helping</h1>
        <p className="text-stone-500 max-w-xl">
          The job market is tough right now. This is a space to support each other — share leads,
          review CVs, do mock interviews, or just talk through what you're navigating.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8 text-sm">
        {[
          { emoji: '📄', title: 'CV reviews', desc: 'Get eyes on your CV from peers' },
          { emoji: '🎤', title: 'Mock interviews', desc: 'Practice with someone who gets it' },
          { emoji: '🔗', title: 'Job sharing', desc: 'Share leads and referrals' },
        ].map(card => (
          <div key={card.title} className="bg-stone-50 border border-stone-200 rounded-2xl p-4">
            <p className="text-2xl mb-2">{card.emoji}</p>
            <p className="font-medium text-stone-800">{card.title}</p>
            <p className="text-stone-500 text-xs mt-0.5">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium text-stone-700">Upcoming sessions</h2>
        <Link href="/events/new?topic=career" className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-600 transition">
          + Host a session
        </Link>
      </div>

      {events && events.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {events.map(e => <EventCard key={e.id} event={e as unknown as Event} />)}
        </div>
      ) : (
        <div className="text-center py-12 text-stone-400">
          <p className="text-lg mb-1">No sessions yet</p>
          <p className="text-sm">Start one — someone needs it.</p>
        </div>
      )}
    </main>
  )
}
