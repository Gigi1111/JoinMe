import { createClient } from '@/lib/supabase/server'
import EventsClient from './EventsClient'
import Link from 'next/link'
import type { Event, EventType, Topic } from '@/lib/types'

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; topic?: string; when?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select('*, creator:users!events_creator_id_fkey(id, name, email), rsvp_count:rsvps(count)')
    .order('datetime', { ascending: true })
    .gte('datetime', new Date().toISOString())

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-800">Events</h1>
        </div>
        <Link href="/events/new"
          className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5">
          <span className="text-base leading-none">+</span> Post event
        </Link>
      </div>

      <EventsClient
        allEvents={(events ?? []) as unknown as Event[]}
        initialType={params.type as EventType | undefined}
        initialTopic={params.topic as Topic | undefined}
        initialWhen={params.when as 'today' | 'week' | undefined}
      />
    </main>
  )
}
