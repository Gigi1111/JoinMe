'use client'

import { googleCalendarUrl } from '@/lib/calendar'

interface EventInfo {
  id: string
  title: string
  datetime: string
  location: string
  type: string
  description?: string | null
}

export default function CalendarModal({ event, onClose }: { event: EventInfo; onClose: () => void }) {
  const date = new Date(event.datetime)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

  const gcalUrl = googleCalendarUrl({
    title: event.title,
    description: event.description,
    location: event.location,
    startIso: event.datetime,
  })
  const icsUrl = `/api/events/${event.id}/ics`
  const ticketUrl = `/events/${event.id}/ticket`

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Top strip */}
        <div className="h-1.5 w-full" style={{ background: 'linear-gradient(to right, #f43f5e, #fb923c)' }} />

        <div className="px-6 pt-5 pb-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xl font-extrabold text-stone-900">You&apos;re in! 🎉</p>
              <p className="text-stone-500 text-sm mt-0.5 leading-snug">{event.title}</p>
            </div>
            <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition ml-3 shrink-0 mt-0.5">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Event date chip */}
          <div className="bg-rose-50 border border-rose-100 rounded-xl px-4 py-3 mb-5 flex items-center gap-2.5">
            <span className="text-lg">📅</span>
            <div>
              <p className="text-sm font-semibold text-stone-800">{dateStr}</p>
              <p className="text-xs text-stone-500">{timeStr} · {event.type === 'online' ? 'Online' : event.location}</p>
            </div>
          </div>

          {/* Section label */}
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2.5">Add to your calendar</p>

          {/* Calendar buttons */}
          <div className="space-y-2 mb-5">
            <a
              href={gcalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 w-full bg-white border border-stone-200 hover:border-rose-300 hover:bg-rose-50 rounded-xl px-4 py-3 transition"
            >
              <span className="text-xl">📆</span>
              <span className="text-sm font-medium text-stone-700">Google Calendar</span>
              <svg className="w-4 h-4 text-stone-400 ml-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>

            <a
              href={icsUrl}
              className="flex items-center gap-3 w-full bg-white border border-stone-200 hover:border-stone-400 hover:bg-stone-50 rounded-xl px-4 py-3 transition"
            >
              <span className="text-xl">🍎</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-stone-700">Apple / Outlook Calendar</p>
                <p className="text-xs text-stone-400">Downloads a .ics file</p>
              </div>
              <svg className="w-4 h-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </a>
          </div>

          {/* Divider */}
          <div className="border-t border-stone-100 mb-4" />

          {/* Save PDF */}
          <button
            onClick={() => window.open(ticketUrl, '_blank')}
            className="flex items-center gap-3 w-full bg-stone-900 hover:bg-stone-700 rounded-xl px-4 py-3 transition"
          >
            <span className="text-xl">🎟️</span>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-white">Save confirmation</p>
              <p className="text-xs text-stone-400">Opens a printable ticket — save as PDF</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
