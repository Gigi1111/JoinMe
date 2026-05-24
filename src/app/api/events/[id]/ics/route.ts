import { createClient } from '@/lib/supabase/server'
import { generateIcs } from '@/lib/calendar'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title, description, datetime, location')
    .eq('id', id)
    .single()

  if (!event) return new Response('Not found', { status: 404 })

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://joinme.app'
  const ics = generateIcs({
    title: event.title,
    description: event.description,
    location: event.location,
    startIso: event.datetime,
    eventUrl: `${siteUrl}/events/${id}`,
  })

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.title.replace(/[^a-z0-9]/gi, '_')}.ics"`,
    },
  })
}
