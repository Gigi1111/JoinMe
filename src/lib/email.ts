import { Resend } from 'resend'
import { googleCalendarUrl } from './calendar'

interface RsvpEmailParams {
  to: string
  userName: string
  event: {
    id: string
    title: string
    datetime: string
    location: string
    type: string
    description?: string | null
  }
  status: 'confirmed' | 'waitlist'
  siteUrl: string
}

export async function sendRsvpEmail({ to, userName, event, status, siteUrl }: RsvpEmailParams) {
  const date = new Date(event.datetime)
  const dateStr = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const isConfirmed = status === 'confirmed'
  const eventUrl = `${siteUrl}/events/${event.id}`
  const gcalUrl = googleCalendarUrl({
    title: event.title,
    description: event.description,
    location: event.location,
    startIso: event.datetime,
  })
  const icsUrl = `${siteUrl}/api/events/${event.id}/ics`
  const firstName = userName.split(' ')[0] || 'there'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${isConfirmed ? `You're in: ${event.title}` : `Waitlist confirmed: ${event.title}`}</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f4;padding:32px 16px;">
  <tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

      <!-- Header -->
      <tr><td style="background:#f43f5e;border-radius:16px 16px 0 0;padding:24px 32px;">
        <span style="color:white;font-size:22px;font-weight:800;letter-spacing:-0.5px;">JoinMe</span>
      </td></tr>

      <!-- Body -->
      <tr><td style="background:white;padding:32px;">

        <p style="margin:0 0 8px;font-size:16px;color:#57534e;">Hey ${firstName},</p>

        ${isConfirmed ? `
        <h1 style="margin:0 0 24px;font-size:24px;font-weight:800;color:#1c1917;line-height:1.2;">
          You're going! 🎉
        </h1>
        ` : `
        <h1 style="margin:0 0 24px;font-size:24px;font-weight:800;color:#1c1917;line-height:1.2;">
          You're on the waitlist
        </h1>
        <p style="margin:0 0 24px;font-size:15px;color:#57534e;line-height:1.6;">
          We'll email you straight away if a spot opens up.
        </p>
        `}

        <!-- Event card -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;margin-bottom:28px;">
          <tr><td style="padding:20px 24px;">
            <p style="margin:0 0 12px;font-size:18px;font-weight:700;color:#1c1917;line-height:1.3;">${event.title}</p>
            <p style="margin:0 0 6px;font-size:14px;color:#57534e;">
              <span style="color:#9f1239;">📅</span>&nbsp; ${dateStr} at ${timeStr}
            </p>
            <p style="margin:0;font-size:14px;color:#57534e;">
              <span style="color:#9f1239;">${event.type === 'online' ? '💻' : '📍'}</span>&nbsp; ${event.location}
            </p>
          </td></tr>
        </table>

        ${isConfirmed ? `
        <!-- Calendar buttons -->
        <p style="margin:0 0 12px;font-size:14px;font-weight:600;color:#1c1917;">Add to your calendar</p>
        <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
          <tr>
            <td style="padding-right:10px;">
              <a href="${gcalUrl}" target="_blank"
                style="display:inline-block;background:#f43f5e;color:white;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none;">
                Google Calendar
              </a>
            </td>
            <td>
              <a href="${icsUrl}" target="_blank"
                style="display:inline-block;background:#1c1917;color:white;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none;">
                Apple / Outlook (.ics)
              </a>
            </td>
          </tr>
        </table>
        ` : ''}

        <!-- View event button -->
        <a href="${eventUrl}" target="_blank"
          style="display:inline-block;border:1.5px solid #e7e5e4;color:#57534e;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none;">
          View event page
        </a>

      </td></tr>

      <!-- Footer -->
      <tr><td style="background:#f5f5f4;border-radius:0 0 16px 16px;padding:20px 32px;text-align:center;">
        <p style="margin:0;font-size:12px;color:#a8a29e;">
          You received this because you RSVPed on JoinMe.<br/>
          <a href="${eventUrl}" style="color:#a8a29e;">View event</a>
        </p>
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>`

  const resend = new Resend(process.env.RESEND_API_KEY)
  return resend.emails.send({
    from: process.env.EMAIL_FROM ?? 'JoinMe <hello@joinme.app>',
    to,
    subject: isConfirmed ? `You're in: ${event.title}` : `Waitlist: ${event.title}`,
    html,
  })
}
