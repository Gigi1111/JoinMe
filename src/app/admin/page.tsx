'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import LocationInput from '@/components/LocationInput'
import type { EventType, Topic } from '@/lib/types'

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    datetime: '',
    type: 'IRL' as EventType,
    topic: 'story' as Topic,
    zoom_link: '',
    is_free: true,
    capacity: '',
  })

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!form.datetime) { setError('Please select a date and time.'); setLoading(false); return }

    const res = await fetch('/api/admin/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        capacity: form.capacity ? parseInt(form.capacity) : null,
        zoom_link: form.zoom_link || null,
      }),
    })

    const json = await res.json()
    if (!res.ok) { setError(json.error); setLoading(false); return }
    router.push(`/events/${json.data.id}`)
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  const topics: Topic[] = ['story', 'career', 'tech', 'language', 'money', 'mindset', 'other']

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-stone-800">Admin — Post event</h1>
        <button onClick={handleLogout} className="text-sm text-stone-400 hover:text-stone-600 transition">
          Sign out
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title">
          <input required value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="Event title" className={input} />
        </Field>

        <Field label="Description (optional)">
          <textarea value={form.description} onChange={e => set('description', e.target.value)}
            rows={3} className={input} />
        </Field>

        <Field label="Type">
          <div className="flex gap-3">
            {(['IRL', 'online'] as EventType[]).map(t => (
              <button key={t} type="button" onClick={() => set('type', t)}
                className={`flex-1 py-2 rounded-xl border text-sm font-medium transition ${
                  form.type === t ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-400'
                }`}>
                {t}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Location">
          <LocationInput
            value={form.location}
            onChange={val => set('location', val)}
            className={input}
          />
        </Field>

        {form.type === 'online' && (
          <Field label="Zoom / meeting link">
            <input required type="url" value={form.zoom_link}
              onChange={e => set('zoom_link', e.target.value)}
              placeholder="https://zoom.us/j/..." className={input} />
          </Field>
        )}

        <Field label="Date & time">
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
        </Field>

        <Field label="Topic">
          <div className="flex flex-wrap gap-2">
            {topics.map(t => (
              <button key={t} type="button" onClick={() => set('topic', t)}
                className={`px-3 py-1.5 rounded-full border text-sm capitalize transition ${
                  form.topic === t ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-400'
                }`}>
                {t}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Capacity (optional)">
          <input type="number" min="1" value={form.capacity}
            onChange={e => set('capacity', e.target.value)}
            placeholder="Leave blank for unlimited" className={input} />
        </Field>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-stone-800 hover:bg-stone-700 text-white py-3 rounded-xl font-medium transition disabled:opacity-50">
          {loading ? 'Posting...' : 'Post event'}
        </button>
      </form>
    </main>
  )
}

const input = 'w-full px-4 py-2.5 border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-400'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
