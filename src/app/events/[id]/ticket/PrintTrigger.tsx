'use client'

import { useEffect } from 'react'

export default function PrintTrigger({ showBar }: { showBar?: boolean }) {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 600)
    return () => clearTimeout(t)
  }, [])

  if (!showBar) return null

  return (
    <div className="no-print bg-stone-800 text-white text-sm px-6 py-3 flex items-center justify-between">
      <span>Your booking confirmation — save as PDF or print</span>
      <button
        onClick={() => window.print()}
        className="bg-white text-stone-800 text-xs font-semibold px-4 py-1.5 rounded-lg"
      >
        Save / Print
      </button>
    </div>
  )
}
