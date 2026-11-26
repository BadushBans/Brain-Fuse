import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, CircleCheck, LoaderCircle } from 'lucide-react'

import { postJson } from '../lib/api'
import { Input, Select, Textarea } from './Field'
import { Button } from './Button'

type Errors = Record<string, string>

const empty = { name: '', email: '', company: '', subject: '', seats: '25', channel: 'whatsapp', notes: '' }

/** Pilot request form. Posts to the Worker, which validates and answers. */
export function PilotForm() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const res = await postJson<{ ok: true }>('/api/pilot', { ...form, seats: Number(form.seats) })
    setBusy(false)
    if (!res.ok) {
      setError(res.error)
      setErrors(res.errors ?? {})
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="grid place-items-center gap-4 rounded-[22px] border border-leaf/25 bg-panel p-10 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-leaf-soft text-leaf-text">
          <CircleCheck className="size-6" />
        </span>
        <div>
          <h3 className="font-display text-[24px]">Request received</h3>
          <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-muted">
            We will send a draft curriculum for “{form.subject || 'your subject'}” within one working day. You can also open the demo now and build it yourself.
          </p>
        </div>
        <Button variant="glass" size="md" onClick={() => { setDone(false); setForm(empty) }}>
          Send another
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[22px] border border-line bg-panel p-6 shadow-card sm:p-8" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Your name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Input label="Work email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Company" value={form.company} onChange={set('company')} error={errors.company} autoComplete="organization" />
        <Input label="Team size" type="number" min={1} max={5000} value={form.seats} onChange={set('seats')} error={errors.seats} />
      </div>
      <Input
        label="What should they get better at?"
        placeholder="Coaching difficult conversations"
        value={form.subject}
        onChange={set('subject')}
        error={errors.subject}
        hint="One sentence. We will send back a 7-day draft."
      />
      <Select label="Delivery channel" value={form.channel} onChange={set('channel')} error={errors.channel}>
        <option value="whatsapp">WhatsApp</option>
        <option value="teams">Microsoft Teams</option>
      </Select>
      <Textarea label="Anything we should know?" value={form.notes} onChange={set('notes')} error={errors.notes} placeholder="Shift workers, 9 languages, no laptops on the floor…" />
      {error && <p className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] text-danger">{error}</p>}
      <Button type="submit" variant="leaf" size="lg" loading={busy} iconRight={busy ? undefined : <ArrowRight className="size-4" />} className="w-full">
        {busy ? 'Sending' : 'Request the pilot'}
      </Button>
      <p className="text-center text-[11.5px] leading-relaxed text-faint">No card. No learner accounts. We reply within one working day.</p>
      {busy && <LoaderCircle aria-hidden className="hidden" />}
    </form>
  )
}
