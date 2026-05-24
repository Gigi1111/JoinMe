export const TOPIC_COLORS: Record<string, {
  pill: string        // active pill (filter)
  badge: string       // badge on card
}> = {
  story:    { pill: 'bg-rose-500 text-white border-rose-500',        badge: 'bg-rose-100 text-rose-700' },
  career:   { pill: 'bg-blue-500 text-white border-blue-500',        badge: 'bg-blue-100 text-blue-700' },
  tech:     { pill: 'bg-violet-500 text-white border-violet-500',    badge: 'bg-violet-100 text-violet-700' },
  language: { pill: 'bg-teal-500 text-white border-teal-500',        badge: 'bg-teal-100 text-teal-700' },
  money:    { pill: 'bg-emerald-500 text-white border-emerald-500',  badge: 'bg-emerald-100 text-emerald-700' },
  mindset:  { pill: 'bg-orange-500 text-white border-orange-500',    badge: 'bg-orange-100 text-orange-700' },
  other:    { pill: 'bg-stone-500 text-white border-stone-500',      badge: 'bg-stone-100 text-stone-600' },
}
