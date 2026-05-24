function fmtIcs(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
}

export function googleCalendarUrl({
  title,
  description,
  location,
  startIso,
  durationMinutes = 60,
}: {
  title: string
  description?: string | null
  location?: string
  startIso: string
  durationMinutes?: number
}) {
  const start = new Date(startIso)
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000)
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${fmtIcs(start)}/${fmtIcs(end)}`,
  })
  if (description) params.set('details', description)
  if (location) params.set('location', location)
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function generateIcs({
  title,
  description,
  location,
  startIso,
  durationMinutes = 60,
  eventUrl,
}: {
  title: string
  description?: string | null
  location?: string
  startIso: string
  durationMinutes?: number
  eventUrl?: string
}) {
  const start = new Date(startIso)
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000)
  const uid = `${start.getTime()}-${encodeURIComponent(title)}@joinme`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JoinMe//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `DTSTART:${fmtIcs(start)}`,
    `DTEND:${fmtIcs(end)}`,
    `SUMMARY:${title}`,
    description ? `DESCRIPTION:${description.replace(/[\r\n]+/g, '\\n')}` : null,
    location ? `LOCATION:${location}` : null,
    eventUrl ? `URL:${eventUrl}` : null,
    `UID:${uid}`,
    `DTSTAMP:${fmtIcs(new Date())}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean) as string[]

  return lines.join('\r\n')
}
