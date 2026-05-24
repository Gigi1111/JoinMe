'use client'

import Link from 'next/link'
import type { Event } from '@/lib/types'

export default function EventCard({ event }: { event: Event }) {
  const date = new Date(event.datetime)
  const now = new Date()
  const isToday = now.toDateString() === date.toDateString()
  const isTomorrow = new Date(now.getTime() + 86400000).toDateString() === date.toDateString()
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayLabel = isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  const timeLabel = `${h}:${m}`

  const rsvpCount = typeof event.rsvp_count === 'object'
    ? (event.rsvp_count as { count: number }).count
    : (event.rsvp_count ?? 0)

  function getDirections(e: React.MouseEvent) {
    e.preventDefault()
    const dest = encodeURIComponent(event.location)
    if (!navigator.geolocation) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=transit`, '_blank')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const origin = encodeURIComponent(`${pos.coords.latitude},${pos.coords.longitude}`)
        window.open(`https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=transit`, '_blank')
      },
      () => window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=transit`, '_blank'),
      { timeout: 5000 }
    )
  }

  const isIRL = event.type === 'IRL'

  return (
    <div className={`group flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-md ${
      isIRL
        ? 'bg-emerald-50 border border-emerald-200 hover:border-emerald-400'
        : 'bg-blue-50 border border-blue-200 hover:border-blue-400'
    }`}>

      {/* Colour bar by type */}
      <div className={`h-1.5 w-full ${isIRL ? 'bg-emerald-400' : 'bg-blue-400'}`} />

      <Link href={`/events/${event.id}`} className="p-5 flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-semibold text-stone-800 leading-snug group-hover:text-rose-600 transition-colors">{event.title}</h3>
          <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
            isIRL ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
          }`}>{event.type}</span>
        </div>

        {/* Date + location */}
        <div className="space-y-1.5 mb-4 flex-1">
          <div className="flex items-center gap-1.5 text-sm text-stone-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 shrink-0 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span className={isToday ? 'text-rose-600 font-medium' : ''}>{dayLabel}</span>
            <span className="text-stone-300">·</span>
            <span>{timeLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 text-sm text-stone-500 min-w-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 shrink-0 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
              <span className="truncate">{event.location}</span>
            </div>
            {event.type === 'IRL' && (
              <button
                onClick={getDirections}
                className="shrink-0 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-0.5 transition"
                title="Get directions"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                Directions
              </button>
            )}
          </div>
        </div>

        {/* Footer pills */}
        <div className={`flex items-center gap-1.5 flex-wrap pt-3 border-t ${isIRL ? 'border-emerald-200' : 'border-blue-200'}`}>
          <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full capitalize">{event.topic}</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-50 text-green-700">
            Free
          </span>
          <span className="ml-auto text-xs text-stone-400">
            {rsvpCount} going
          </span>
        </div>
      </Link>
    </div>
  )
}
