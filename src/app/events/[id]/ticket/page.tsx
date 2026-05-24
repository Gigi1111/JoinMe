import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PrintTrigger from './PrintTrigger'

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: event } = await supabase
    .from('events')
    .select('title, datetime, location, type, topic, description, creator:users!events_creator_id_fkey(name, email)')
    .eq('id', id)
    .single()

  if (!event) notFound()

  const date = new Date(event.datetime)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const host = (event.creator as { name?: string; email?: string } | null)
  const hostName = host?.name || host?.email || 'the host'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://joinme.app'

  return (
    <>
      <PrintTrigger />

      {/* Screen: instruction bar */}
      <PrintTrigger showBar />

      {/* Ticket */}
      <div className="min-h-screen bg-stone-100 flex items-start justify-center py-10 px-4">
        <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-lg">

          {/* Header strip */}
          <div style={{ background: 'linear-gradient(135deg, #f43f5e, #fb923c)' }} className="px-8 py-6">
            <p className="text-white text-lg font-800 tracking-tight font-extrabold">JoinMe</p>
            <p className="text-rose-100 text-xs mt-0.5">joinme.app</p>
          </div>

          {/* Confirmed badge */}
          <div className="px-8 pt-6 pb-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-stone-900 text-base">Booking Confirmed</p>
              <p className="text-stone-400 text-xs">Free to attend</p>
            </div>
          </div>

          {/* Event title */}
          <div className="px-8 pb-6">
            <h1 className="text-2xl font-extrabold text-stone-900 leading-tight">{event.title}</h1>
            <p className="text-stone-500 text-sm mt-1">Hosted by {hostName}</p>
          </div>

          {/* Perforated divider */}
          <div className="relative px-4">
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100" />
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100" />
            <div className="border-t-2 border-dashed border-stone-200" />
          </div>

          {/* Details */}
          <div className="px-8 py-6 space-y-4">
            <div className="flex gap-3">
              <span className="text-stone-400 text-lg">📅</span>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wide font-medium mb-0.5">Date & Time</p>
                <p className="text-stone-800 font-semibold text-sm">{dateStr}</p>
                <p className="text-stone-500 text-sm">{timeStr}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="text-stone-400 text-lg">{event.type === 'online' ? '💻' : '📍'}</span>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wide font-medium mb-0.5">
                  {event.type === 'online' ? 'Online Event' : 'Location'}
                </p>
                <p className="text-stone-800 font-semibold text-sm">{event.location}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="text-stone-400 text-lg">🏷️</span>
              <div>
                <p className="text-xs text-stone-400 uppercase tracking-wide font-medium mb-0.5">Topic</p>
                <p className="text-stone-800 font-semibold text-sm capitalize">{event.topic}</p>
              </div>
            </div>
          </div>

          {/* Second perforated divider */}
          <div className="relative px-4">
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100" />
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100" />
            <div className="border-t-2 border-dashed border-stone-200" />
          </div>

          {/* Footer */}
          <div className="px-8 py-5">
            <p className="text-xs text-stone-400 mb-1">Event link</p>
            <p className="text-xs text-stone-600 font-mono break-all">{siteUrl}/events/{id}</p>
          </div>

        </div>
      </div>
    </>
  )
}
