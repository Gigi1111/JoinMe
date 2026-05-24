'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import CalendarModal from './CalendarModal'

interface EventInfo {
  id: string
  title: string
  datetime: string
  location: string
  type: string
  description?: string | null
}

export default function RsvpButton({
  eventId,
  userId,
  initialStatus,
  isFull,
  eventInfo,
}: {
  eventId: string
  userId: string | null
  initialStatus: 'confirmed' | 'waitlist' | null
  isFull: boolean
  eventInfo: EventInfo
}) {
  const [status, setStatus] = useState(initialStatus)
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const router = useRouter()

  async function handleClick() {
    if (!userId) { router.push('/login'); return }
    setLoading(true)

    const action = status ? 'cancel' : 'join'
    const res = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, action }),
    })
    const json = await res.json()
    if (res.ok) {
      setStatus(json.status)
      if (json.status === 'confirmed') setShowModal(true)
    }

    router.refresh()
    setLoading(false)
  }

  return (
    <>
      {showModal && (
        <CalendarModal event={eventInfo} onClose={() => setShowModal(false)} />
      )}

      {status === 'confirmed' && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-green-700 font-medium">You&apos;re going!</span>
          <button onClick={() => setShowModal(true)}
            className="text-sm text-rose-500 hover:underline transition">
            + Add to calendar
          </button>
          <button onClick={handleClick} disabled={loading}
            className="text-sm text-stone-400 hover:text-stone-600 transition disabled:opacity-50">
            {loading ? '...' : 'Cancel RSVP'}
          </button>
        </div>
      )}

      {status === 'waitlist' && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-amber-700 font-medium">You&apos;re on the waitlist</span>
          <button onClick={handleClick} disabled={loading}
            className="text-sm text-stone-400 hover:text-stone-600 transition disabled:opacity-50">
            {loading ? '...' : 'Leave waitlist'}
          </button>
        </div>
      )}

      {!status && (
        <button
          onClick={handleClick}
          disabled={loading}
          className={`px-6 py-3 rounded-xl font-medium text-sm transition disabled:opacity-50 ${
            isFull
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-rose-500 hover:bg-rose-600 text-white'
          }`}
        >
          {loading ? '...' : isFull ? 'Join waitlist' : 'Join this event'}
        </button>
      )}
    </>
  )
}
