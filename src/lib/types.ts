export type EventType = 'IRL' | 'online'

export type Topic =
  | 'story'
  | 'career'
  | 'tech'
  | 'language'
  | 'money'
  | 'mindset'
  | 'other'

export interface User {
  id: string
  email: string
  name: string
  created_at: string
}

export interface Event {
  id: string
  title: string
  location: string
  datetime: string
  type: EventType
  topic: Topic
  creator_id: string
  description?: string
  is_free: boolean
  donation_link?: string | null
  capacity?: number | null
  lat?: number | null
  lng?: number | null
  created_at: string
  // joined from users
  creator?: User
  // joined from rsvps
  rsvp_count?: number | { count: number }
  user_has_rsvped?: boolean
}

export interface Rsvp {
  user_id: string
  event_id: string
  status: 'confirmed' | 'waitlist'
  created_at: string
}
