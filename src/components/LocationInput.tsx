'use client'

import { useEffect, useRef } from 'react'

const PRIVATE_TYPES = ['premise', 'subpremise', 'street_address', 'route']
const PUBLIC_TYPES = ['establishment', 'park', 'point_of_interest', 'natural_feature', 'transit_station']

interface Props {
  value: string
  onChange: (value: string) => void
  onPrivacyWarning?: (isPrivate: boolean) => void
  onPlaceVerified?: (isPublic: boolean | null) => void
  onCoordinates?: (lat: number, lng: number) => void
  className?: string
}

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if ((window as any).__gmapsReady) return Promise.resolve()

  return new Promise((resolve, reject) => {
    (window as any).initGoogleMaps = () => {
      (window as any).__gmapsReady = true
      resolve()
    }
    const existing = document.getElementById('gmaps-script')
    if (existing) { existing.addEventListener('load', resolve); return }
    const script = document.createElement('script')
    script.id = 'gmaps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&loading=async&callback=initGoogleMaps`
    script.async = true
    script.defer = true
    script.onerror = reject
    document.head.appendChild(script)
  })
}

export default function LocationInput({ onChange, onPrivacyWarning, onPlaceVerified, onCoordinates, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey) return

    let mounted = true

    loadGoogleMaps(apiKey).then(async () => {
      if (!mounted || !containerRef.current) return

      const { PlaceAutocompleteElement } = await google.maps.importLibrary('places') as google.maps.PlacesLibrary

      const autocomplete = new PlaceAutocompleteElement({
        componentRestrictions: { country: 'de' },
      } as any)

      containerRef.current.innerHTML = ''
      containerRef.current.appendChild(autocomplete)

      autocomplete.addEventListener('gmp-select', async (event: Event) => {
        const prediction = (event as any).placePrediction
        if (!prediction) return
        const place = prediction.toPlace()
        await place.fetchFields({ fields: ['displayName', 'formattedAddress', 'types', 'location'] })

        const name = place.displayName
        const address = place.formattedAddress
        const display = name && address ? `${name}, ${address}` : address || name || ''
        onChange(display)

        const types: string[] = (place as any).types ?? []
        const isPrivate = types.some(t => PRIVATE_TYPES.includes(t))
        const isPublic = types.some(t => PUBLIC_TYPES.includes(t))
        onPrivacyWarning?.(isPrivate)
        onPlaceVerified?.(isPublic ? true : isPrivate ? false : null)

        const loc = (place as any).location
        if (loc) onCoordinates?.(loc.lat(), loc.lng())
      })
    })

    return () => { mounted = false }
  }, [])

  return (
    <div ref={containerRef} className={className} />
  )
}
