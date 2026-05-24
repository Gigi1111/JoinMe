'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import LocationInput from '@/components/LocationInput'
import type { EventType, Topic } from '@/lib/types'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

export default function NewEventPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [privateWarning, setPrivateWarning] = useState(false)
  const [publicConfirmed, setPublicConfirmed] = useState(false)
  const [googleVerified, setGoogleVerified] = useState<boolean | null>(null)
  const isFree = true
  const currency = '€'
  const [capacity, setCapacity] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)

  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    datetime: '',
    type: 'IRL' as EventType,
    topic: 'story' as Topic,
    zoom_link: '',
    donation_link: '',
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!form.datetime) { setError('Please select a date and time.'); setLoading(false); return }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data, error: err } = await supabase
      .from('events')
      .insert({
        ...form,
        creator_id: user.id,
        is_free: isFree,
        price: isFree ? null : null,
        currency: isFree ? null : currency,
        capacity: capacity ? parseInt(capacity) : null,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        donation_link: form.donation_link || null,
      })
      .select()
      .single()

    if (err) { setError(err.message); setLoading(false); return }
    if (!data?.id) { setError('No event ID returned — check console'); setLoading(false); return }
    router.push(`/events/${data.id}`)
  }

  const topics: Topic[] = ['story', 'career', 'tech', 'language', 'money', 'mindset', 'other']
  const showPublicCheck = form.type === 'IRL' && form.location.length > 0

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">Post an event</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title">
          <input required value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="Morning run in Hackney" className={input} />
        </Field>

        <Field label="What will you share?">
          <textarea value={form.description} onChange={e => set('description', e.target.value)}
            rows={3} placeholder="e.g. I switched from graphic design to web dev in 8 months without a bootcamp. I'll share what actually helped, what I'd skip, and how I landed my first role." className={`${input} placeholder:text-stone-400`} />
        </Field>

        <Field label="Location">
          <LocationInput
            value={form.location}
            onChange={val => { set('location', val); setPublicConfirmed(false); setGoogleVerified(null); setCoords(null) }}
            onPrivacyWarning={setPrivateWarning}
            onPlaceVerified={setGoogleVerified}
            onCoordinates={(lat, lng) => setCoords({ lat, lng })}
            className={input}
          />
        </Field>

        {/* Google-verified public place badge */}
        {googleVerified === true && (
          <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Verified public place via Google Maps
          </div>
        )}

        {/* Private address warning */}
        {privateWarning && (
          <div className="flex gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-sm text-amber-800">
            <span className="text-lg leading-none">⚠️</span>
            <p>This looks like a private address. Consider using a nearby public landmark or venue name instead.</p>
          </div>
        )}

        {/* Manual confirmation — only shown when Google couldn't verify (typed manually or ambiguous) */}
        {showPublicCheck && googleVerified === null && (
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={publicConfirmed}
              onChange={e => setPublicConfirmed(e.target.checked)}
              className="mt-0.5 accent-rose-500 w-4 h-4 shrink-0"
            />
            <span className="text-sm text-stone-700">
              I confirm this is a <strong>publicly accessible space</strong> and safe for attendees to visit.
            </span>
          </label>
        )}

        <Field label="Date & time">
          <div className="space-y-2">
            <div className="flex gap-2">
              {['Today', 'Tomorrow'].map(label => {
                const d = new Date()
                if (label === 'Tomorrow') d.setDate(d.getDate() + 1)
                return (
                  <button key={label} type="button" onClick={() => {
                    // Set date only, leave time unset so user must pick a future time
                    const dateOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate())
                    setSelectedDate(dateOnly)
                    set('datetime', '')
                  }}
                    className={`px-3 py-1.5 rounded-lg border text-sm transition ${
                      selectedDate?.toDateString() === new Date(d.getFullYear(), d.getMonth(), d.getDate()).toDateString()
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'border-stone-300 text-stone-600 hover:border-rose-400'
                    }`}>
                    {label}
                  </button>
                )
              })}
            </div>
            <DatePicker
              selected={selectedDate}
              onChange={(d: Date | null) => {
                setSelectedDate(d)
                set('datetime', d ? d.toISOString() : '')
              }}
              showTimeSelect
              timeIntervals={15}
              dateFormat="dd MMM yyyy, HH:mm"
              timeFormat="HH:mm"
              minDate={new Date()}
              minTime={
                selectedDate && selectedDate.toDateString() === new Date().toDateString()
                  ? new Date()
                  : new Date(new Date().setHours(0, 0, 0, 0))
              }
              maxTime={new Date(new Date().setHours(23, 59, 59, 0))}
              placeholderText="Pick a date and time"
              required
              className={input}
              wrapperClassName="w-full"
            />
          </div>
        </Field>

        <Field label="Type">
          <div className="flex gap-3">
            {(['IRL', 'online'] as EventType[]).map(t => (
              <button key={t} type="button" onClick={() => set('type', t)}
                className={`flex-1 py-2 rounded-xl border text-sm font-medium transition ${
                  form.type === t ? 'bg-rose-500 text-white border-rose-500' : 'border-stone-300 text-stone-600 hover:border-rose-400'
                }`}>
                {t}
              </button>
            ))}
          </div>
        </Field>

        {form.type === 'online' && (
          <Field label="Zoom / meeting link">
            <input
              required
              type="url"
              value={form.zoom_link}
              onChange={e => set('zoom_link', e.target.value)}
              placeholder="https://zoom.us/j/..."
              className={input}
            />
            <p className="text-xs text-stone-400 mt-1.5">Only visible to RSVPed attendees, 1 hour before the event starts.</p>
          </Field>
        )}

        <Field label="Topic">
          <div className="flex flex-wrap gap-2">
            {topics.map(t => (
              <button key={t} type="button" onClick={() => set('topic', t)}
                className={`px-3 py-1.5 rounded-full border text-sm capitalize transition ${
                  form.topic === t ? 'bg-rose-500 text-white border-rose-500' : 'border-stone-300 text-stone-600 hover:border-rose-400'
                }`}>
                {t}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Capacity (optional)">
          <div className="flex items-center gap-3">
            <input
              type="number" min="1" step="1"
              value={capacity} onChange={e => setCapacity(e.target.value)}
              placeholder="Unlimited"
              className={input}
            />
            {capacity && (
              <button type="button" onClick={() => setCapacity('')}
                className="text-xs text-stone-400 hover:text-stone-600 shrink-0">
                Clear
              </button>
            )}
          </div>
          <p className="text-xs text-stone-400 mt-1.5">Leave blank for unlimited. A waitlist will be created when full.</p>
        </Field>

        <Field label="Donation link (optional)">
          <input
            type="url"
            value={form.donation_link}
            onChange={e => set('donation_link', e.target.value)}
            placeholder="https://ko-fi.com/yourname"
            className={input}
          />
          <p className="text-xs text-stone-400 mt-1.5">Add your Ko-fi, PayPal, or any link if you'd like attendees to support your work. All events are free to attend.</p>
        </Field>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-medium transition disabled:opacity-50">
          {loading ? 'Posting...' : 'Post event'}
        </button>
      </form>
    </main>
  )
}

const input = 'w-full px-4 py-2.5 border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-400'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
