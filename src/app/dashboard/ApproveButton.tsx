'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ApproveButton({ eventId, userId }: { eventId: string; userId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function approve() {
    setLoading(true)
    await supabase
      .from('rsvps')
      .update({ status: 'confirmed' })
      .eq('event_id', eventId)
      .eq('user_id', userId)
    router.refresh()
    setLoading(false)
  }

  return (
    <button onClick={approve} disabled={loading}
      className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg transition disabled:opacity-50">
      {loading ? '...' : 'Approve'}
    </button>
  )
}
