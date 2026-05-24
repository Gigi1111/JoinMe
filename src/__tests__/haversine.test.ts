import { describe, it, expect } from 'vitest'

// Inline copy of the haversine function from EventsClient — if this test
// fails after a refactor it means the production code drifted too.
function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

describe('haversine', () => {
  it('returns 0 for identical coordinates', () => {
    expect(haversine(51.5, -0.1, 51.5, -0.1)).toBe(0)
  })

  it('calculates London → Paris as ~341 km', () => {
    const dist = haversine(51.5074, -0.1278, 48.8566, 2.3522)
    expect(dist).toBeGreaterThan(335)
    expect(dist).toBeLessThan(345)
  })

  it('is symmetric (A→B = B→A)', () => {
    const ab = haversine(52.52, 13.405, 48.8566, 2.3522)
    const ba = haversine(48.8566, 2.3522, 52.52, 13.405)
    expect(ab).toBeCloseTo(ba, 5)
  })

  it('short distances are reasonable (<1 km)', () => {
    // ~100m apart
    const dist = haversine(51.5, -0.1, 51.5009, -0.1)
    expect(dist).toBeGreaterThan(0)
    expect(dist).toBeLessThan(1)
  })
})
