'use client'

import { useState } from 'react'

export default function DirectionsButton({ destination }: { destination: string }) {
  const [loading, setLoading] = useState(false)

  function handleClick() {
    const dest = encodeURIComponent(destination)

    if (!navigator.geolocation) {
      // No geolocation support — open Maps without origin
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=transit`, '_blank')
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const origin = `${pos.coords.latitude},${pos.coords.longitude}`
        window.open(
          `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${dest}&travelmode=transit`,
          '_blank'
        )
        setLoading(false)
      },
      () => {
        // User denied or error — fall back without origin
        window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=transit`, '_blank')
        setLoading(false)
      },
      { timeout: 5000 }
    )
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1 rounded-full transition disabled:opacity-50"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5"/>
      </svg>
      {loading ? 'Locating...' : 'Get directions'}
    </button>
  )
}
