'use client'

import { useEffect, useRef } from 'react'
import type { Event } from '@/lib/types'

interface Props {
  events: Event[]
}

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if ((window as any).__gmapsReady) return Promise.resolve()

  return new Promise((resolve, reject) => {
    if (document.getElementById('gmaps-script')) {
      const poll = setInterval(() => {
        if ((window as any).__gmapsReady) { clearInterval(poll); resolve() }
      }, 100)
      return
    }
    (window as any).initGoogleMaps = () => { (window as any).__gmapsReady = true; resolve() }
    const script = document.createElement('script')
    script.id = 'gmaps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&loading=async&callback=initGoogleMaps`
    script.async = true
    script.defer = true
    script.onerror = reject
    document.head.appendChild(script)
  })
}

const TOPIC_COLORS: Record<string, string> = {
  tech: '#6366f1',
  career: '#f59e0b',
  wellness: '#10b981',
  creative: '#ec4899',
  social: '#f43f5e',
  session: '#8b5cf6',
  other: '#78716c',
}

export default function EventsMap({ events }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey || !mapRef.current) return

    const irlEvents = events.filter(e => e.type === 'IRL' && e.lat && e.lng)

    loadGoogleMaps(apiKey).then(async () => {
      if (!mapRef.current) return

      const { Map, InfoWindow } = await google.maps.importLibrary('maps') as google.maps.MapsLibrary
      const { AdvancedMarkerElement } = await google.maps.importLibrary('marker') as google.maps.MarkerLibrary

      // Default center: Berlin
      const defaultCenter = { lat: 52.52, lng: 13.405 }
      const center = irlEvents.length > 0
        ? { lat: irlEvents[0].lat!, lng: irlEvents[0].lng! }
        : defaultCenter

      const map = new Map(mapRef.current, {
        center,
        zoom: 12,
        mapId: 'joinme-events-map',
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      })

      const infoWindow = new InfoWindow()

      irlEvents.forEach(event => {
        const color = TOPIC_COLORS[event.topic] ?? TOPIC_COLORS.other
        const date = new Date(event.datetime)
        const isToday = new Date().toDateString() === date.toDateString()

        // Custom marker pin
        const pin = document.createElement('div')
        pin.style.cssText = `
          background: ${color};
          color: white;
          padding: 4px 8px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 600;
          font-family: sans-serif;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0,0,0,0.25);
          border: 2px solid white;
          cursor: pointer;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
        `
        if (isToday) {
          pin.style.outline = '2px solid #f43f5e'
          pin.style.outlineOffset = '2px'
        }
        pin.textContent = event.title

        const marker = new AdvancedMarkerElement({
          map,
          position: { lat: event.lat!, lng: event.lng! },
          content: pin,
          title: event.title,
        })

        marker.addListener('click', () => {
          const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
          const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
          const rsvpCount = typeof event.rsvp_count === 'object'
            ? (event.rsvp_count as any).count
            : (event.rsvp_count ?? 0)

          infoWindow.setContent(`
            <div style="font-family:sans-serif;padding:4px 2px;min-width:180px">
              <div style="font-weight:600;font-size:14px;margin-bottom:6px;color:#1c1917">${event.title}</div>
              <div style="font-size:12px;color:#78716c;margin-bottom:2px">${dateStr} · ${timeStr}</div>
              <div style="font-size:12px;color:#78716c;margin-bottom:8px">${event.location}</div>
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:10px">
                <span style="background:${color};color:white;font-size:10px;padding:2px 8px;border-radius:999px;font-weight:600;text-transform:capitalize">${event.topic}</span>
                <span style="font-size:11px;color:#a8a29e">${rsvpCount} going</span>
              </div>
              <a href="/events/${event.id}" style="display:block;text-align:center;background:#f43f5e;color:white;padding:6px 0;border-radius:8px;font-size:12px;font-weight:600;text-decoration:none">
                View event
              </a>
            </div>
          `)
          infoWindow.open(map, marker)
        })
      })
    })
  }, [events])

  return (
    <div ref={mapRef} className="w-full rounded-2xl overflow-hidden border border-stone-200" style={{ height: '520px' }} />
  )
}
