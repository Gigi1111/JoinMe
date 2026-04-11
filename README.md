# JoinMe

A women-first social events platform — lightweight "post + join instantly" for IRL and online events.

Core differentiator: travel-time filtering, women/FLINTA-first, spontaneous activity layer.

---

## Stack

- **Next.js** (App Router, TypeScript)
- **Supabase** — auth (email magic link), PostgreSQL, Row Level Security
- **Tailwind CSS**
- **Vercel** — deployment

---

## Database (3 tables)

```
users   — id, email, name, created_at
events  — id, title, location, datetime, type (IRL/online), topic, creator_id
rsvps   — user_id, event_id, created_at (composite PK)
```

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing / browse events |
| `/events` | Event list with filters |
| `/events/new` | Create event form |
| `/events/[id]` | Event detail + RSVP |
| `/dashboard` | My hosted events + RSVPs |
| `/sessions` | Experience sharing sessions |
| `/careers` | Career co-helping group |
| `/login` | Email magic link auth |

---

## Build Phases

### Phase 1 — MVP
- [x] Project setup (Next.js + Supabase + Tailwind)
- [ ] Supabase project + DB tables + RLS policies
- [ ] Auth (email magic link, protected routes)
- [ ] Events list + filters
- [ ] Create event form
- [ ] RSVP button

### Phase 2 — Special Pages
- [ ] `/sessions` — Experience sharing (seeded topics)
- [ ] `/careers` — Career co-helping group

### Phase 3 — Full Features
- [ ] User preferences (distance, timeframe, topics)
- [ ] Distance/travel-time filtering (Mapbox)
- [ ] Paid events (Stripe)
- [ ] Notifications

---

## Getting Started

```bash
cp .env.example .env.local
# fill in your Supabase URL + anon key

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
