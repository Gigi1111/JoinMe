'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Close menu on route change
  useEffect(() => setOpen(false), [pathname])

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const navLinks = [
    { href: '/events', label: 'Events' },
    { href: '/sessions', label: 'Sessions' },
    { href: '/careers', label: 'Careers' },
    ...(user ? [{ href: '/dashboard', label: 'Dashboard' }] : []),
  ]

  return (
    <nav className="border-b border-stone-200 bg-white sticky top-0 z-20">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold text-rose-500 text-lg shrink-0">JoinMe</Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-4 text-sm">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href} className="text-stone-600 hover:text-stone-900">{l.label}</Link>
          ))}
          {user ? (
            <>
              <Link href="/events/new" className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition">+ Post event</Link>
              <button onClick={signOut} className="text-stone-400 hover:text-stone-600">Sign out</button>
            </>
          ) : (
            <Link href="/login" className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1.5 rounded-lg transition">Sign in</Link>
          )}
        </div>

        {/* Mobile: sign in / post + hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          {user
            ? <Link href="/events/new" className="bg-rose-500 text-white text-xs px-3 py-1.5 rounded-lg">+ Post</Link>
            : <Link href="/login" className="bg-rose-500 text-white text-xs px-3 py-1.5 rounded-lg">Sign in</Link>
          }
          <button onClick={() => setOpen(o => !o)} className="p-2 text-stone-600" aria-label="Menu">
            {open ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="sm:hidden border-t border-stone-100 bg-white px-4 py-3 space-y-1">
          {navLinks.map(l => (
            <Link key={l.href} href={l.href}
              className="block py-2.5 text-stone-700 text-sm border-b border-stone-100 last:border-0">
              {l.label}
            </Link>
          ))}
          {user && (
            <button onClick={signOut} className="block w-full text-left py-2.5 text-sm text-stone-400">
              Sign out
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
