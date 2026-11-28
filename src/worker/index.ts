import { Hono } from 'hono'

import { CHANNELS } from '../lib/channels'
import { RECIPE } from '../lib/recipe'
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

/*
  The delivery catalogue. A client asks what exists; the server is the only
  place that knows which adapters are configured. `connected` is derived from
  the presence of credentials, so it can never claim a channel it cannot use.
*/
app.get('/api/channels', (c) =>
  c.json({
    channels: CHANNELS.map(({ id, label, kind, note, adapter, limits, supports }) => ({
      id,
      label,
      kind,
      note,
      limits,
      supports,
      status: adapter.env.every((key) => Boolean((c.env as Record<string, unknown>)[key])) ? 'connected' : 'modelled',
      ingress: adapter.ingress,
    })),
  }),
)

/*
  The recipe's public face: its version, its layer names and nothing else. The
  instruction text itself never leaves the server — same rule the pilot draft
  sets for its Matrix prompt. A client can cite the method; it cannot exfiltrate it.
*/
app.get('/api/recipe', (c) =>
  c.json({
    id: RECIPE.id,
    version: RECIPE.version,
    released: RECIPE.released,
    invariants: RECIPE.invariants,
    layers: RECIPE.layers.map(({ n, id, name, job }) => ({ n, id, name, job })),
  }),
)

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

/*
  The workspace backup. It is an asset in `public/`, served through a route so the
  response carries a filename and an attachment disposition instead of letting the
  browser guess. Built by `bun run archive`; it excludes itself from its own tree.
*/
app.get('/download/workspace.tar.gz', async (c) => {
  const asset = await c.env.ASSETS.fetch(new URL('/imprint-workspace.tar.gz', c.req.url))
  if (!asset.ok) return c.json({ error: 'No archive built. Run `bun run archive`.' }, 404)
  return new Response(asset.body, {
    headers: {
      'content-type': 'application/gzip',
      'content-disposition': 'attachment; filename="imprint-workspace.tar.gz"',
      'cache-control': 'public, max-age=300',
    },
  })
})

// Everything else is the SPA: the asset binding answers index.html for
// unknown paths, so deep links and reloads land on the right page.









app.get('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
