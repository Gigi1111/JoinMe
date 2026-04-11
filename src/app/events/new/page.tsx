'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { EventType, Topic } from '@/lib/types'

export default function NewEventPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    datetime: '',
    type: 'IRL' as EventType,
    topic: 'social' as Topic,
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data, error: err } = await supabase
      .from('events')
      .insert({ ...form, creator_id: user.id })
      .select()
      .single()

    if (err) { setError(err.message); setLoading(false); return }
    router.push(`/events/${data.id}`)
  }

  const topics: Topic[] = ['tech', 'career', 'wellness', 'creative', 'social', 'session', 'other']

  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">Post an event</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title">
          <input required value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="Morning run in Hackney" className={input} />
        </Field>

        <Field label="Description (optional)">
          <textarea value={form.description} onChange={e => set('description', e.target.value)}
            rows={3} placeholder="Tell people what to expect..." className={input} />
        </Field>

        <Field label="Location">
          <input required value={form.location} onChange={e => set('location', e.target.value)}
            placeholder="Victoria Park / Zoom link" className={input} />
        </Field>

        <Field label="Date & time">
          <input required type="datetime-local" value={form.datetime} onChange={e => set('datetime', e.target.value)}
            className={input} />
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
