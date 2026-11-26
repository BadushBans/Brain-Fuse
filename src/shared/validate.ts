/*
  Form rules shared by the browser and the Worker, so a message the page shows
  is exactly what the server would answer.
*/

export type Errors = Record<string, string>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(v: unknown): string | null {
  const s = typeof v === 'string' ? v.trim() : ''
  if (!s) return 'Enter your email address.'
  if (s.length > 200 || !EMAIL.test(s)) return 'Enter a valid work email, like you@company.com.'
  return null
}

export type PilotInput = {
  name?: unknown
  email?: unknown
  company?: unknown
  subject?: unknown
  seats?: unknown
  channel?: unknown
  notes?: unknown
}

export function validatePilot(b: PilotInput): Errors {
  const e: Errors = {}
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  if (!name) e.name = 'Enter your name.'
  else if (name.length > 80) e.name = 'Keep it under 80 characters.'

  const email = validateEmail(b.email)
  if (email) e.email = email

  const company = typeof b.company === 'string' ? b.company.trim() : ''
  if (!company) e.company = 'Enter your company.'

  const subject = typeof b.subject === 'string' ? b.subject.trim() : ''
  if (subject.length < 3) e.subject = 'Tell us the subject in a few words.'
  else if (subject.length > 160) e.subject = 'Keep it under 160 characters.'

  const seats = typeof b.seats === 'number' ? b.seats : Number(b.seats)
  if (!Number.isFinite(seats) || seats < 1) e.seats = 'How many people are on the team?'
  else if (seats > 5000) e.seats = 'For more than 5,000 seats, talk to us directly.'

  if (b.channel !== 'whatsapp' && b.channel !== 'teams') e.channel = 'Choose WhatsApp or Teams.'

  const notes = typeof b.notes === 'string' ? b.notes.trim() : ''
  if (notes.length > 1000) e.notes = 'Keep it under 1,000 characters.'

  return e
}
