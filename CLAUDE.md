@AGENTS.md

# JoinMe — Project Status

A community events platform for women to discover and host IRL/online events. Built with Next.js 16, Supabase (auth + DB), Tailwind CSS v4, Google Maps.

## Stack
- **Framework**: Next.js 16.2.3 (React 19) — read `node_modules/next/dist/docs/` before writing any Next.js code
- **Auth/DB**: Supabase (`@supabase/ssr`) — magic link (OTP) auth
- **Styling**: Tailwind CSS v4
- **Maps**: Google Maps JS API (manual script loader in `EventsMap.tsx`; Places API in `LocationInput.tsx`)
- **Date picker**: `react-datepicker`

## Key Architecture
- Server components fetch data; client components handle interactivity
- Admin panel uses a separate cookie-based session (`admin_session=1`), not Supabase auth
- Middleware protects `/dashboard`, `/events/new` (Supabase auth) and `/admin/*` (cookie)
- All events are fetched server-side and passed to `EventsClient` for client-side filtering (no pagination)

## What's Built
- `/` — hero, upcoming events grid (6), feature tiles
- `/login` — magic link email OTP
- `/auth/callback` — Supabase SSR callback
- `/events` — full filter panel (when, type, topic, spots, distance), list/map toggle → `EventsClient` + `EventsMap`
- `/events/[id]` — event detail, RSVP/waitlist, zoom link reveal 1hr before, directions
- `/events/new` — create event form with Google Places location verification, coords capture, waitlist
- `/dashboard` — hosted events, confirmed RSVPs, waitlist management (approve button)
- `/sessions` — filtered view for topic=session events
- `/careers` — filtered view for topic=career events
- `/admin` — cookie-auth'd admin event creation (can set paid events, any creator_id)
- `/admin/login` — password-based cookie session

## DB Schema (supabase/schema.sql)
Tables: `users`, `events`, `rsvps` — all with RLS enabled.

**Migrations to run** (in order, if DB was already deployed):
1. `supabase/migrations/add_lat_lng_to_events.sql` — adds `lat`/`lng` columns
2. `supabase/migrations/update_topics_and_add_donation_link.sql` — updates topic constraint, drops price/currency, adds `donation_link`

## Vision & Positioning

JoinMe is a **live knowledge-sharing platform** — people host events to share real experiences and skills. No video storage. No payment processing. Think: "How I switched from designer to web dev", "How I learned English fast", "How I negotiated my first freelance rate."

**Who it's for**: Open to everyone, but intentionally centered on women. The copy, examples, and tone signal a safe space where women's voices lead. Men are welcome to attend and learn, but this is built *for* female experiences and the gaps that most platforms ignore.

**Business model**: Community-driven, donation-based. The app never handles money. Hosts optionally add an external donation link (Ko-fi, PayPal, etc.). Attendees choose to donate directly.

**Core format**: Live events only — online (Zoom/Meet) or IRL. No recorded content, no async video.

## Topics (knowledge-focused, replaces old generic topics)
- `story` — Personal journeys & life pivots
- `career` — Jobs, freelancing, interviews, salary
- `tech` — Coding, tools, building things
- `language` — Language learning & culture
- `money` — Finance, rates, negotiation
- `mindset` — Confidence, resilience, wellbeing
- `other`

> **DB note**: Topic is a CHECK constraint. When changing topics, always create a migration in `supabase/migrations/` AND update `supabase/schema.sql`.

## What's Not Built Yet
- **Profile editing** — no `/profile` page; users can't update their name after signup
- **Event editing/deletion** — hosts have no edit/delete UI
- **Email notifications** — no RSVP confirmations, reminders, or waitlist promotion emails
- **Server-side filtering/pagination** — all events loaded client-side (fine for MVP, add before scale)
- **OG meta tags** — needed for social sharing / viral growth

## Env Vars Required
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — needed for LocationInput (Places) and EventsMap
- `NEXT_PUBLIC_SITE_URL` — full URL e.g. `https://joinme.app` (used in emails + ICS links)
- `ADMIN_PASSWORD` — used by `/api/admin/login`
- `RESEND_API_KEY` — from resend.com, for RSVP confirmation emails
- `EMAIL_FROM` — e.g. `JoinMe <hello@joinme.app>` (must use a Resend-verified domain)

## Testing

**Framework**: Vitest + React Testing Library + jsdom
**Run**: `npm test` (one-shot CI) · `npm run test:watch` (dev)
**Files**: `src/__tests__/`

| File | What it guards |
|---|---|
| `topics.test.ts` | Phase 1 topic set is exact, no legacy topics, pill/badge classes present |
| `haversine.test.ts` | Distance formula — known distances, symmetry, edge cases |
| `EventCard.test.tsx` | Render correctness — title, location, topic, RSVP count, date labels, directions button |

> When adding a new topic, update `topics.ts`, the DB migration, AND add a case to `topics.test.ts`.

## Monitoring & Alerting

### 1. CI — GitHub Actions ✅ done
`.github/workflows/test.yml` runs `npm test` on every push and PR. Blocks merge if tests fail.
To also block Vercel production deploys: Vercel dashboard → Settings → Git → Required Checks → add `test`.

### 2. Deploy to Vercel (prerequisite for uptime monitoring)
App is currently local only — no deployed URL yet.
1. Push repo to GitHub if not already: `git remote add origin <your-github-repo-url>`
2. vercel.com → Import project → pick the repo → Framework: Next.js
3. Add all env vars from `.env.local` in the Vercel dashboard (Settings → Environment Variables)
4. After deploy, copy the production URL (e.g. `https://joinme.vercel.app`)
5. Add `NEXT_PUBLIC_SITE_URL=https://your-url.vercel.app` to Vercel env vars + `.env.local`
6. For Vercel deploy checks: Settings → Git → Required Checks → add `test` (blocks deploys if CI fails)

### 3. Uptime — UptimeRobot (free, ~3 min — do after deploy)
Tells you when the site is completely down (DNS failure, server crash, Vercel outage).
1. Sign up at uptimerobot.com (free)
2. New monitor → HTTP(s) → paste your Vercel production URL → interval: 5 min
3. Add your email as alert contact

### 4. Error tracking — Sentry (~10 min — can do before deploy)
Tells you when something is broken for users but the site is technically "up" — JS errors, failed API calls, server exceptions. Free tier is enough for MVP.
1. Run interactively in your terminal: `npx @sentry/wizard@latest -i nextjs`
   (Auto-patches `next.config`, creates `instrumentation.ts`, adds `SENTRY_DSN` to `.env.local`)
2. Sentry dashboard → Alerts → Create Alert → "New Issue" → email notification
3. Add `SENTRY_DSN` to Vercel env vars after deploy

### 4. Supabase alerts (skip for now — revisit at scale)
These are only useful once you have real traffic. At MVP scale they'll never fire.
- **High CPU** — would fire if the "load all events" query (no pagination) gets slow under load. Not a problem until you have hundreds of events + concurrent users.
- **High memory** — same story; Postgres connection pool filling up is a scale problem.
- **Auth rate limit** — would fire if bots spam your magic link endpoint. Worth enabling once you launch publicly, but not before.

To set up when ready: Supabase dashboard → Project Settings → Alerts.

## Roadmap
- **Phase 1** ✅ Hero copy, topics, donation link field, bug fixes
- **Phase 2** ✅ OG meta tags per event (social sharing preview cards)
  - `generateMetadata` in `/events/[id]/page.tsx`
  - Dynamic OG image in `/events/[id]/opengraph-image.tsx` (1200×630, rose gradient)
  - Site-wide fallback OG tags in `layout.tsx`
  - Fixed `/sessions` page: now filters `topic=story`
  - Fixed `EventsClient` topic pills + `EventCard` price badge
- **Phase 3** ✅ RSVP confirmation emails
  - `/api/rsvp` route handles join/cancel + sends email via Resend
  - `/api/events/[id]/ics` returns `.ics` file for Apple Calendar / Outlook
  - `src/lib/email.ts` — HTML email template with Google Calendar + ICS buttons
  - `src/lib/calendar.ts` — `googleCalendarUrl()` and `generateIcs()` helpers
  - Email is fire-and-forget (RSVP never fails due to email error)
- **Phase 4** ← *current*: Server-side filtering + pagination (before scale)