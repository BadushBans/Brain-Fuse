import { Hono } from 'hono'

import { validatePilot } from '../shared/validate'
import type { PilotInput } from '../shared/validate'

/*
  The Worker in front of the static site. Every form posts here and gets the
  same validation the browser runs (src/shared/validate.ts). Nothing is stored
  server-side: the manager app keeps its workspace in localStorage so the demo
  works with no database, no login and no API keys.

  When you take this to real customers, the natural next step is D1: campaigns,
  modules and the audit log map one-to-one onto tables, and `sendNext` in
  src/lib/imprint.ts becomes the delivery route plus a scheduled worker.
*/
type Env = { ASSETS: Fetcher }

const app = new Hono<{ Bindings: Env }>()

async function body<T>(c: { req: { json: <J>() => Promise<J> } }): Promise<Partial<T> | null> {
  try {
    const v = await c.req.json<unknown>()
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Partial<T>) : null
  } catch {
    return null
  }
}

app.get('/api/health', (c) => c.json({ ok: true }))

app.post('/api/pilot', async (c) => {
  const b = await body<PilotInput>(c)
  if (!b) return c.json({ error: 'Send a JSON object.' }, 400)
  const errors = validatePilot(b)
  if (Object.keys(errors).length) return c.json({ error: 'Check the highlighted fields.', errors }, 422)
  const seats = Number(b.seats)
  const days = seats > 60 ? 21 : 14
  return c.json({
    ok: true,
    pilot: { subject: b.subject, seats, days, channel: b.channel, reply: 'one working day' },
  })
})

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

// Everything else is the SPA: the asset binding answers index.html for
// unknown paths, so deep links and reloads land on the right page.
app.get('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
