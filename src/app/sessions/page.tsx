import { createClient } from '@/lib/supabase/server'
import EventCard from '@/components/EventCard'
import Link from 'next/link'
import type { Event } from '@/lib/types'

export default async function SessionsPage() {
  const supabase = await createClient()

  const { data: sessions } = await supabase
    .from('events')
    .select('*, creator:users!events_creator_id_fkey(id, name, email), rsvp_count:rsvps(count)')
    .eq('topic', 'story')
    .gte('datetime', new Date().toISOString())
    .order('datetime', { ascending: true })

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-stone-800 mb-2">Experience Sharing Sessions</h1>
        <p className="text-stone-500 max-w-xl">
          A chilled space for women to share their journeys — building apps with AI, going freelance,
          changing careers, moving abroad, and more. Come to listen, or come to share.
        </p>
      </div>

      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 mb-8 text-sm text-rose-700">
        <p className="font-medium mb-1">Want to host a session?</p>
        <p className="text-rose-600 mb-3">Share your story — it doesn't have to be perfect, just real.</p>
        <Link href="/events/new?topic=story" className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-600 transition inline-block">
          Host a session
        </Link>
      </div>

      {sessions && sessions.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {sessions.map(s => <EventCard key={s.id} event={s as unknown as Event} />)}
        </div>
      ) : (
        <div className="text-center py-16 text-stone-400">
          <p className="text-lg mb-1">No sessions scheduled yet</p>
          <p className="text-sm">Be the first to host one.</p>
        </div>
      )}
    </main>
  )
}
