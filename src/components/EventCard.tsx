import Link from 'next/link'
import type { Event } from '@/lib/types'

export default function EventCard({ event }: { event: Event }) {
  const date = new Date(event.datetime)
  const isToday = new Date().toDateString() === date.toDateString()

  return (
    <Link href={`/events/${event.id}`} className="block bg-white border border-stone-200 rounded-2xl p-5 hover:border-rose-300 hover:shadow-sm transition">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-stone-800 leading-snug">{event.title}</h3>
        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
          event.type === 'IRL'
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-blue-50 text-blue-700'
        }`}>
          {event.type}
        </span>
      </div>

      <div className="text-sm text-stone-500 space-y-1">
        <p>
          {isToday ? 'Today' : date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
          {' · '}
          {date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
        </p>
        <p>{event.location}</p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full capitalize">{event.topic}</span>
        {event.rsvp_count !== undefined && (
          <span className="text-xs text-stone-400">{event.rsvp_count} going</span>
        )}
      </div>
    </Link>
  )
}
