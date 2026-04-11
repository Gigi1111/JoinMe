export type EventType = 'IRL' | 'online'

export type Topic =
  | 'tech'
  | 'career'
  | 'wellness'
  | 'creative'
  | 'social'
  | 'session'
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
  created_at: string
  // joined from users
  creator?: User
  // joined from rsvps
  rsvp_count?: number
  user_has_rsvped?: boolean
}

export interface Rsvp {
  user_id: string
  event_id: string
  created_at: string
}
