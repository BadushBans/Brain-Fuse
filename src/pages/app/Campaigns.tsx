import { useState } from 'react'
import { ArrowRight, Check, Clock3, Plus, Send, Sparkles } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Input, Select, Textarea } from '../../components/Field'
import { Modal } from '../../components/Modal'
import { useToast } from '../../components/Toast'
import { CHANNELS, CHANNEL_LABEL, CHANNEL_IDS } from '../../lib/channels'
import type { Channel } from '../../lib/channels'
import { createCampaign, prettyDate, useWorkspace, pct } from '../../lib/imprint'
import type { NewCampaign, Tone } from '../../lib/imprint'
import { Link, navigate, useLocation } from '../../lib/router'
import { CampaignPill, Empty, PageHeader } from './ui'

const DAY_OPTIONS = [7, 10, 14, 21, 28, 42, 56]

export function Campaigns() {
  const [w, setW] = useWorkspace()
  const { search } = useLocation()
  const [composer, setComposer] = useState(search.includes('new=1'))
  const toast = useToast()

  return (
    <>
      <PageHeader title="Campaigns" lede="One subject, one team, one sequence of daily lessons. Every campaign is a draft until you approve it.">
        <Button variant="leaf" size="md" icon={<Plus className="size-4" />} onClick={() => setComposer(true)}>
          New campaign
        </Button>
      </PageHeader>

      <div className="grid gap-5 p-5 sm:p-8 lg:p-10">
        {w.campaigns.length === 0 ? (
          <Empty
            title="No campaigns yet"
            body="Name a subject your team should be better at. Imprint drafts the sequence and you review it before anything sends."
            action={<Button variant="leaf" onClick={() => setComposer(true)} icon={<Plus className="size-4" />}>Create the first campaign</Button>}
          />
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {w.campaigns.map((c) => {
              const sent = c.modules.filter((m) => m.status === 'sent').length
              const approved = c.modules.filter((m) => m.status !== 'draft').length
              const next = c.modules.find((m) => m.status === 'approved')
              return (
                <li key={c.id} className="flex flex-col rounded-[18px] border border-line bg-panel p-5 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/app/campaigns/${c.id}`} className="font-display text-[22px] leading-tight hover:text-leaf-text">
                          {c.subject}
                        </Link>
                        <CampaignPill status={c.status} />
                      </div>
                      <p className="mt-1 text-[12.5px] text-muted">{c.audience}</p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-line bg-panel-2 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">{CHANNEL_LABEL[c.channel]}</span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 border-y border-line py-3">
                    <Metric value={`${sent}/${c.modules.length}`} label="sent" />
                    <Metric value={`${approved}`} label="approved" />
                    <Metric value={c.baseline ? pct(c.baseline) : '—'} label="baseline" />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-faint">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3" aria-hidden /> {c.days} days
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="size-3" aria-hidden /> {c.modules.filter((m) => m.adaptive).length} adaptive
                    </span>
                    <span>created {prettyDate(c.createdAt)}</span>
                    {c.checkpoint7 !== null && (
                      <span className="inline-flex items-center gap-1 text-leaf-text">
                        <Check className="size-3" aria-hidden /> day 7 {pct(c.checkpoint7)}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[12px] text-muted">{next ? `Next: day ${next.day} · ${next.title}` : c.status === 'complete' ? 'All modules delivered' : 'Waiting on review'}</p>
                    <Link href={`/app/campaigns/${c.id}`} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-leaf-text hover:underline">
                      {c.status === 'review' ? 'Review curriculum' : 'Open'} <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <div className="rounded-[18px] border border-line bg-panel-2 p-5">
          <p className="eyebrow">How the gate works</p>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-muted">
            Imprint generates the whole sequence at once. Every module starts as a <Badge tone="day">Draft</Badge>, becomes <Badge tone="leaf">Approved</Badge> when a named reviewer signs it
            off, and only then can it be <Badge tone="neutral">Sent</Badge>. The delivery button is disabled while nothing is approved — including in this demo.
          </p>
        </div>
      </div>

      <Composer
        open={composer}
        onClose={() => setComposer(false)}
        onCreated={(id) => {
          setComposer(false)
          navigate(`/app/campaigns/${id}`)
        }}
        create={(input) => {
          const next = createCampaign(w, input)
          setW(next)
          toast(`${input.days} modules drafted — review them before anything sends`)
          return next.campaigns[0].id
        }}
      />
    </>
  )
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-[19px] leading-none">{value}</p>
      <p className="mt-1 text-[10.5px] uppercase tracking-[0.1em] text-faint">{label}</p>
    </div>
  )
}

const initial: NewCampaign = { subject: '', audience: '', goal: '', days: 14, channel: 'whatsapp', tone: 'warm' }

function Composer({ open, onClose, create, onCreated }: { open: boolean; onClose: () => void; create: (input: NewCampaign) => string; onCreated: (id: string) => void }) {
  const [form, setForm] = useState<NewCampaign>(initial)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof NewCampaign>(k: K, v: NewCampaign[K]) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Modal open={open} onClose={onClose} title="New campaign" description="The draft is generated in a second. Nothing sends until you approve it." className="max-w-2xl">
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (form.subject.trim().length < 3) return setError('Give the campaign a subject.')
          if (form.audience.trim().length < 2) return setError('Who is this for?')
          setError(null)
          onCreated(create({ ...form, subject: form.subject.trim(), audience: form.audience.trim() }))
        }}
      >
        <Input label="Subject" placeholder="Coaching difficult conversations" value={form.subject} onChange={(e) => set('subject', e.target.value)} hint="One skill or behaviour, not a whole curriculum." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Who is it for?" placeholder="Team leads and shift supervisors" value={form.audience} onChange={(e) => set('audience', e.target.value)} />
          <Select label="Length" value={String(form.days)} onChange={(e) => set('days', Number(e.target.value))} hint="7 days to 2 months.">
            {DAY_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </Select>
        </div>
        <Textarea label="What should change?" placeholder="Run honest performance conversations without damaging trust" value={form.goal} onChange={(e) => set('goal', e.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Channel" value={form.channel} onChange={(e) => set('channel', e.target.value as Channel)} hint={CHANNELS.find((c) => c.id === form.channel)?.note}>
            {CHANNEL_IDS.map((id) => (
              <option key={id} value={id}>
                {CHANNEL_LABEL[id]}
              </option>
            ))}
          </Select>
          <Select label="Voice" value={form.tone} onChange={(e) => set('tone', e.target.value as Tone)} hint="You can change this later for unsent modules.">
            <option value="direct">Direct</option>
            <option value="warm">Warm</option>
            <option value="playful">Playful</option>
          </Select>
        </div>
        {error && <p className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-[13px] text-danger">{error}</p>}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[11.5px] text-faint">
            <Send className="size-3.5" aria-hidden /> Draft only. Review unlocks sending.
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="leaf" icon={<Sparkles className="size-4" />}>
              Draft {form.days} lessons
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
