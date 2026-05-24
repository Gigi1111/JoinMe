import { ImageResponse } from 'next/og'
import { createClient } from '@/lib/supabase/server'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title, description, datetime, location, type, topic')
    .eq('id', id)
    .single()

  if (!event) {
    return new ImageResponse(
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#f43f5e',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ color: 'white', fontSize: 72, fontWeight: 800 }}>JoinMe</span>
      </div>,
      { ...size }
    )
  }

  const date = new Date(event.datetime)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const isOnline = event.type === 'online'

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 60%, #fecdd3 100%)',
        display: 'flex',
        flexDirection: 'column',
        padding: '64px 80px',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 48 }}>
        <span style={{ fontSize: 30, fontWeight: 800, color: '#f43f5e', letterSpacing: '-0.5px' }}>
          JoinMe
        </span>
        <span
          style={{
            fontSize: 18,
            color: isOnline ? '#1d4ed8' : '#065f46',
            background: isOnline ? '#dbeafe' : '#d1fae5',
            padding: '5px 14px',
            borderRadius: 24,
            fontWeight: 600,
          }}
        >
          {isOnline ? 'Online' : 'In person'}
        </span>
        <span
          style={{
            fontSize: 18,
            color: '#15803d',
            background: '#dcfce7',
            padding: '5px 14px',
            borderRadius: 24,
            fontWeight: 600,
          }}
        >
          Free to attend
        </span>
      </div>

      {/* Title */}
      <div
        style={{
          fontSize: event.title.length > 55 ? 52 : event.title.length > 35 ? 64 : 76,
          fontWeight: 800,
          color: '#1c1917',
          lineHeight: 1.1,
          letterSpacing: '-1.5px',
          maxWidth: 960,
          flex: 1,
        }}
      >
        {event.title}
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 32 }}>
        <span style={{ fontSize: 26, color: '#57534e' }}>
          {dateStr} · {timeStr}
        </span>
        {event.location && (
          <>
            <span style={{ fontSize: 26, color: '#d6d3d1' }}>·</span>
            <span
              style={{
                fontSize: 26,
                color: '#57534e',
                maxWidth: 400,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {event.location}
            </span>
          </>
        )}
      </div>
    </div>,
    { ...size }
  )
}
