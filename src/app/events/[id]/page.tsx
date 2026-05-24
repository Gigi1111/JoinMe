import { createClient } from '@/lib/supabase/server'
import RsvpButton from './RsvpButton'
import DirectionsButton from './DirectionsButton'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title, description, datetime, location, type')
    .eq('id', id)
    .single()

  if (!event) return { title: 'Event — JoinMe' }

  const date = new Date(event.datetime)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const fallbackDesc = `${event.type === 'online' ? 'Online' : 'In person'} on ${dateStr} at ${event.location}. Free to attend.`
  const description = event.description || fallbackDesc

  return {
    title: `${event.title} — JoinMe`,
    description,
    openGraph: {
      title: event.title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: event.title,
      description,
    },
  }
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('*, creator:users!events_creator_id_fkey(id, name, email), rsvps(user_id, status)')
    .eq('id', id)
    .single()

  if (eventError) {
    console.error('Event fetch error:', eventError.message)
    notFound()
  }
  if (!event) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const userRsvp = event.rsvps?.find((r: { user_id: string; status: string }) => r.user_id === user?.id)
  const userStatus = userRsvp?.status ?? null
  const confirmedCount = event.rsvps?.filter((r: { status: string }) => r.status === 'confirmed').length ?? 0
  const isFull = event.capacity != null && confirmedCount >= event.capacity
  const date = new Date(event.datetime)
  const now = new Date()
  const oneHourBefore = new Date(date.getTime() - 60 * 60 * 1000)
  const showZoomLink = event.type === 'online' && event.zoom_link && userStatus === 'confirmed' && now >= oneHourBefore

  const isToday = date.toDateString() === now.toDateString()
  const isTomorrow = date.toDateString() === new Date(now.getTime() + 86400000).toDateString()
  const dayLabel = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">

      {/* Badges */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
          event.type === 'IRL' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
        }`}>{event.type}</span>
        <span className="text-xs px-2.5 py-1 rounded-full bg-stone-100 text-stone-500 capitalize">{event.topic}</span>
        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-green-50 text-green-700">Free to attend</span>
        {isFull && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">Full · waitlist open</span>
        )}
      </div>

      {/* Title */}
      <h1 className="text-3xl font-semibold text-stone-900 mb-2 leading-tight">{event.title}</h1>
      <p className="text-stone-500 text-sm mb-8">
        Hosted by <span className="text-stone-700 font-medium">{event.creator?.name || event.creator?.email}</span>
      </p>

      {/* Description */}
      {event.description && (
        <p className="text-stone-600 leading-relaxed mb-8 text-base">{event.description}</p>
      )}

      {/* Info cards */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-stone-50 rounded-2xl p-4">
          <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">When</p>
          <p className="font-medium text-stone-800 text-sm">{dayLabel}</p>
          <p className="text-stone-500 text-sm">{date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>

        <div className="bg-stone-50 rounded-2xl p-4">
          <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Going</p>
          <p className="font-medium text-stone-800 text-sm">
            {confirmedCount}{event.capacity ? ` / ${event.capacity}` : ''} people
          </p>
          {event.capacity && (
            <div className="mt-1.5 h-1.5 bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, (confirmedCount / event.capacity) * 100)}%` }}
              />
            </div>
          )}
        </div>

        <div className="bg-stone-50 rounded-2xl p-4 col-span-2">
          <p className="text-xs text-stone-400 mb-1 uppercase tracking-wide">Where</p>
          <p className="font-medium text-stone-800 text-sm">{event.location}</p>
          {event.type === 'IRL' && (
            <div className="mt-2">
              <DirectionsButton destination={event.location} />
            </div>
          )}
        </div>
      </div>

      {/* Zoom link for online events */}
      {event.type === 'online' && (
        <div className="mb-8">
          {showZoomLink ? (
            <a href={event.zoom_link} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl font-medium text-sm hover:bg-blue-100 transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 10l4.553-2.07A1 1 0 0121 8.84v6.32a1 1 0 01-1.447.91L15 14"/><rect x="3" y="7" width="12" height="10" rx="2"/></svg>
              Join meeting
            </a>
          ) : (
            <p className="text-xs text-stone-400 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3">
              {userStatus === 'confirmed'
                ? 'Meeting link will appear here 1 hour before the event.'
                : 'RSVP to get the meeting link 1 hour before the event.'}
            </p>
          )}
        </div>
      )}

      {/* Donation */}
      {event.donation_link && (
        <div className="mb-6 bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-stone-800">Support the host</p>
            <p className="text-xs text-stone-500 mt-0.5">This event is free — donate if it helped you.</p>
          </div>
          <a href={event.donation_link} target="_blank" rel="noopener noreferrer"
            className="shrink-0 bg-amber-400 hover:bg-amber-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition">
            Donate
          </a>
        </div>
      )}

      {/* RSVP */}
      <RsvpButton
        eventId={event.id}
        userId={user?.id ?? null}
        initialStatus={userStatus as 'confirmed' | 'waitlist' | null}
        isFull={isFull}
        eventInfo={{
          id: event.id,
          title: event.title,
          datetime: event.datetime,
          location: event.location,
          type: event.type,
          description: event.description,
        }}
      />

      {/* Back link */}
      <div className="mt-8 pt-8 border-t border-stone-100">
        <Link href="/events" className="text-sm text-stone-400 hover:text-stone-600">← Back to events</Link>
      </div>
    </main>
  )
}
