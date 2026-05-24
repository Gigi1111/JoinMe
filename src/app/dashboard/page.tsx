import { createClient } from '@/lib/supabase/server'
import EventCard from '@/components/EventCard'
import ApproveButton from './ApproveButton'
import { redirect } from 'next/navigation'
import type { Event } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('name').eq('id', user.id).single()

  const [{ data: hosted }, { data: rsvpedRows }] = await Promise.all([
    supabase
      .from('events')
      .select('*, rsvp_count:rsvps(count), rsvps(user_id, status, user:users(id, name, email))')
      .eq('creator_id', user.id)
      .order('datetime', { ascending: true }),
    supabase
      .from('rsvps')
      .select('status, event:events(*, rsvp_count:rsvps(count))')
      .eq('user_id', user.id),
  ])

  const confirmedRsvps = rsvpedRows?.filter(r => r.status === 'confirmed').map(r => r.event).filter(Boolean) ?? []
  const waitlistedRsvps = rsvpedRows?.filter(r => r.status === 'waitlist').map(r => r.event).filter(Boolean) ?? []

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-12">
      <h1 className="text-2xl font-semibold text-stone-800">
        Hey {profile?.name || user.email?.split('@')[0]}
      </h1>

      {/* Hosted events + waitlist management */}
      <section>
        <h2 className="text-lg font-medium text-stone-700 mb-4">Events you're hosting</h2>
        {hosted && hosted.length > 0 ? (
          <div className="space-y-4">
            {hosted.map(e => {
              const waitlist = e.rsvps?.filter((r: { status: string }) => r.status === 'waitlist') ?? []
              return (
                <div key={e.id}>
                  <EventCard event={e as unknown as Event} />
                  {waitlist.length > 0 && (
                    <div className="mt-2 border border-amber-200 bg-amber-50 rounded-xl p-4">
                      <p className="text-sm font-medium text-amber-800 mb-3">
                        Waitlist ({waitlist.length})
                      </p>
                      <div className="space-y-2">
                        {waitlist.map((r: { user_id: string; user: { name: string; email: string } }) => (
                          <div key={r.user_id} className="flex items-center justify-between gap-2">
                            <span className="text-sm text-stone-700">
                              {r.user?.name || r.user?.email}
                            </span>
                            <ApproveButton eventId={e.id} userId={r.user_id} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-stone-400 text-sm">You haven't posted any events yet.</p>
        )}
      </section>

      {/* Confirmed RSVPs */}
      <section>
        <h2 className="text-lg font-medium text-stone-700 mb-4">Events you're going to</h2>
        {confirmedRsvps.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {confirmedRsvps.map((e: unknown) => <EventCard key={(e as Event).id} event={e as Event} />)}
          </div>
        ) : (
          <p className="text-stone-400 text-sm">No confirmed RSVPs yet.</p>
        )}
      </section>

      {/* Waitlisted */}
      {waitlistedRsvps.length > 0 && (
        <section>
          <h2 className="text-lg font-medium text-stone-700 mb-4">Waitlisted</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {waitlistedRsvps.map((e: unknown) => <EventCard key={(e as Event).id} event={e as Event} />)}
          </div>
        </section>
      )}
    </main>
  )
}
