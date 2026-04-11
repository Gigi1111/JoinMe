'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="border-b border-stone-200 bg-white sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold text-rose-500 text-lg">JoinMe</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/events" className="text-stone-600 hover:text-stone-900">Events</Link>
          <Link href="/sessions" className="text-stone-600 hover:text-stone-900">Sessions</Link>
          <Link href="/careers" className="text-stone-600 hover:text-stone-900">Careers</Link>
          {user ? (
            <>
              <Link href="/dashboard" className="text-stone-600 hover:text-stone-900">Dashboard</Link>
              <Link href="/events/new" className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition">+ Post event</Link>
              <button onClick={signOut} className="text-stone-400 hover:text-stone-600">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition">Sign in</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
