'use client'

import { useState, useEffect, useMemo } from 'react'
import EventCard from '@/components/EventCard'
import EventsMap from '@/components/EventsMap'
import Link from 'next/link'
import type { Event, EventType, Topic } from '@/lib/types'
import { TOPIC_COLORS } from '@/lib/topics'

const DISTANCE_OPTIONS = [2, 5, 10, 20]

function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

interface Props {
  allEvents: Event[]
  initialType?: EventType
  initialTopic?: Topic
  initialWhen?: 'today' | 'week'
}

export default function EventsClient({ allEvents, initialType, initialTopic, initialWhen }: Props) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationStatus, setLocationStatus] = useState<'idle' | 'asking' | 'granted' | 'denied'>('idle')
  const [maxDistance, setMaxDistance] = useState<number | null>(null)
  const [typeFilter, setTypeFilter] = useState<EventType | null>(initialType ?? null)
  const [topicFilter, setTopicFilter] = useState<Topic | null>(initialTopic ?? null)
  const [whenFilter, setWhenFilter] = useState<'today' | 'week' | null>(initialWhen ?? null)
  const [spotsFilter, setSpotsFilter] = useState<'available' | 'popular' | null>(null)
  const [view, setView] = useState<'list' | 'map'>('list')

  useEffect(() => {
    const cached = localStorage.getItem('joinme_location')
    if (cached) {
      setUserLocation(JSON.parse(cached))
      setLocationStatus('granted')
      return
    }
    if (navigator.geolocation) setLocationStatus('asking')
  }, [])

  function requestLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setUserLocation(loc)
        setLocationStatus('granted')
        localStorage.setItem('joinme_location', JSON.stringify(loc))
      },
      () => setLocationStatus('denied'),
      { timeout: 8000 }
    )
  }

  const filtered = useMemo(() => {
    let evs = [...allEvents]

    if (whenFilter === 'today') {
      const end = new Date(); end.setHours(23, 59, 59)
      evs = evs.filter(e => new Date(e.datetime) <= end)
    } else if (whenFilter === 'week') {
      const end = new Date(); end.setDate(end.getDate() + 7)
      evs = evs.filter(e => new Date(e.datetime) <= end)
    }

    if (typeFilter) evs = evs.filter(e => e.type === typeFilter)
    if (view === 'map') evs = evs.filter(e => e.type === 'IRL')
    if (topicFilter) evs = evs.filter(e => e.topic === topicFilter)

    if (spotsFilter === 'available') {
      evs = evs.filter(e => {
        if (!e.capacity) return true
        const count = typeof e.rsvp_count === 'object' ? (e.rsvp_count as any).count : (e.rsvp_count ?? 0)
        return count < e.capacity
      })
    } else if (spotsFilter === 'popular') {
      evs = evs.filter(e => {
        const count = typeof e.rsvp_count === 'object' ? (e.rsvp_count as any).count : (e.rsvp_count ?? 0)
        return count >= 3
      })
    }

    if (maxDistance && userLocation) {
      evs = evs.filter(e => {
        if (!e.lat || !e.lng) return true
        return haversine(userLocation.lat, userLocation.lng, e.lat, e.lng) <= maxDistance
      })
    }

    return evs
  }, [allEvents, whenFilter, typeFilter, topicFilter, maxDistance, userLocation, spotsFilter, view])

  const topics: Topic[] = ['story', 'career', 'tech', 'language', 'money', 'mindset', 'other']
  const hasActiveFilters = !!(whenFilter || typeFilter || topicFilter || maxDistance || spotsFilter)

  return (
    <div>
      {/* Location banner */}
      {locationStatus === 'asking' && (
        <div className="mb-5 flex items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-blue-800">
            <span>📍</span>
            <span>Allow location to filter events by distance</span>
          </div>
          <button onClick={requestLocation}
            className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg transition">
            Allow
          </button>
        </div>
      )}

      {/* Filter panel */}
      <div className="mb-5 rounded-2xl border border-stone-200 bg-stone-50 divide-y divide-stone-200">

        {/* When */}
        <FilterRow label="When">
          <Pill label="Any time" active={!whenFilter} onClick={() => setWhenFilter(null)} />
          <Pill label="Today" active={whenFilter === 'today'} onClick={() => setWhenFilter(w => w === 'today' ? null : 'today')} />
          <Pill label="This week" active={whenFilter === 'week'} onClick={() => setWhenFilter(w => w === 'week' ? null : 'week')} />
        </FilterRow>

        {/* Event type */}
        <FilterRow label="Type">
          <Pill label="All" active={!typeFilter} onClick={() => setTypeFilter(null)} color="neutral" />
          <Pill label="🌿 IRL" active={typeFilter === 'IRL'} onClick={() => setTypeFilter(t => t === 'IRL' ? null : 'IRL')} color="emerald" />
          <Pill label="💻 Online" active={typeFilter === 'online'} onClick={() => setTypeFilter(t => t === 'online' ? null : 'online')} color="blue" />
        </FilterRow>

        {/* Topic */}
        <FilterRow label="Topic">
          <Pill label="All" active={!topicFilter} onClick={() => setTopicFilter(null)} />
          {topics.map(t => (
            <Pill key={t} label={t} active={topicFilter === t}
              onClick={() => setTopicFilter(v => v === t ? null : t)}
              activeClass={TOPIC_COLORS[t]?.pill} />
          ))}
        </FilterRow>

        {/* Spots / popularity */}
        <FilterRow label="Spots">
          <Pill label="All" active={!spotsFilter} onClick={() => setSpotsFilter(null)} />
          <Pill label="Has spots" active={spotsFilter === 'available'} onClick={() => setSpotsFilter(v => v === 'available' ? null : 'available')} />
          <Pill label="Popular (3+)" active={spotsFilter === 'popular'} onClick={() => setSpotsFilter(v => v === 'popular' ? null : 'popular')} />
        </FilterRow>

        {/* Distance */}
        <FilterRow label="Distance">
          {locationStatus === 'granted' ? (
            <>
              <Pill label="Any" active={!maxDistance} onClick={() => setMaxDistance(null)} />
              {DISTANCE_OPTIONS.map(d => (
                <Pill key={d} label={`< ${d}km`} active={maxDistance === d} onClick={() => setMaxDistance(v => v === d ? null : d)} />
              ))}
            </>
          ) : locationStatus === 'denied' ? (
            <span className="text-xs text-stone-400">Location access denied</span>
          ) : (
            <button onClick={requestLocation} className="text-xs text-blue-600 hover:underline">
              Allow location to enable
            </button>
          )}
        </FilterRow>

      </div>

      {/* Results bar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-stone-400">
          {filtered.length} event{filtered.length !== 1 ? 's' : ''}
          {maxDistance && userLocation ? ` within ${maxDistance}km` : ''}
        </p>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button onClick={() => { setWhenFilter(null); setTypeFilter(null); setTopicFilter(null); setMaxDistance(null); setSpotsFilter(null) }}
              className="text-xs text-rose-500 hover:underline">
              Clear filters
            </button>
          )}
          <div className="flex rounded-xl border border-stone-200 overflow-hidden text-xs">
            <button onClick={() => setView('list')}
              className={`px-3 py-1.5 transition ${view === 'list' ? 'bg-stone-800 text-white' : 'text-stone-500 hover:bg-stone-50'}`}>
              List
            </button>
            <button onClick={() => setView('map')}
              className={`px-3 py-1.5 transition ${view === 'map' ? 'bg-stone-800 text-white' : 'text-stone-500 hover:bg-stone-50'}`}>
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Grid / Map */}
      {view === 'map' ? (
        <EventsMap events={filtered} />
      ) : filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(event => <EventCard key={event.id} event={event} />)}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🌸</p>
          <p className="text-stone-600 font-medium mb-1">No events found</p>
          <p className="text-stone-400 text-sm mb-5">Try adjusting your filters</p>
          <Link href="/events/new"
            className="bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition inline-block">
            Post an event
          </Link>
        </div>
      )}
    </div>
  )
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="text-xs font-medium text-stone-400 uppercase tracking-wide w-16 shrink-0">{label}</span>
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide flex-1">
        {children}
      </div>
    </div>
  )
}

function Pill({ label, active, onClick, color = 'rose', activeClass: customActive }: {
  label: string
  active: boolean
  onClick: () => void
  color?: 'rose' | 'emerald' | 'blue' | 'neutral'
  activeClass?: string
}) {
  const defaultActive = {
    rose: 'bg-rose-500 text-white border-rose-500',
    emerald: 'bg-emerald-500 text-white border-emerald-500',
    blue: 'bg-blue-500 text-white border-blue-500',
    neutral: 'bg-stone-700 text-white border-stone-700',
  }[color]

  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-3 py-1 rounded-full text-xs border transition capitalize whitespace-nowrap ${
        active
          ? (customActive ?? defaultActive)
          : 'border-stone-300 text-stone-600 bg-white hover:border-rose-300 hover:text-rose-600'
      }`}
    >
      {label}
    </button>
  )
}
