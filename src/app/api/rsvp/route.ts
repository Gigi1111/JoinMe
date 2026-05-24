import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendRsvpEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  const { eventId, action } = await req.json() as { eventId: string; action: 'join' | 'cancel' }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://joinme.app'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })

  if (action === 'cancel') {
    const { error } = await supabase.from('rsvps').delete()
      .eq('event_id', eventId).eq('user_id', user.id)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ status: null })
  }

  // Determine if event is full
  const [{ data: event }, { count: confirmedCount }] = await Promise.all([
    supabase.from('events')
      .select('id, title, datetime, location, type, description, capacity')
      .eq('id', eventId).single(),
    supabase.from('rsvps')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', eventId).eq('status', 'confirmed'),
  ])

  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  const isFull = event.capacity != null && (confirmedCount ?? 0) >= event.capacity
  const newStatus = isFull ? 'waitlist' : 'confirmed'

  const { error: insertError } = await supabase.from('rsvps')
    .insert({ event_id: eventId, user_id: user.id, status: newStatus })
  if (insertError) return NextResponse.json({ error: insertError.message }, { status: 400 })

  // Send confirmation email (non-blocking — don't fail the RSVP if email fails)
  if (process.env.RESEND_API_KEY) {
    const { data: profile } = await supabase
      .from('users').select('name, email').eq('id', user.id).single()
    sendRsvpEmail({
      to: profile?.email ?? user.email ?? '',
      userName: profile?.name || '',
      event,
      status: newStatus,
      siteUrl,
    }).catch(console.error)
  }

  return NextResponse.json({ status: newStatus })
}
