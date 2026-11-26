import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { Download, Printer, TrendingUp } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'
import {
  ROI_DEFAULTS,
  currency,
  downloadCsv,
  metrics,
  pct,
  reportRows,
  roi,
  useWorkspace,
} from '../../lib/imprint'
import type { RoiInputs } from '../../lib/imprint'
import { Bar, CampaignPill, PageHeader, Panel, Stat } from './ui'

export function Report() {
  const [w] = useWorkspace()
  const toast = useToast()
  const [inputs, setInputs] = useState<RoiInputs>(ROI_DEFAULTS)
  const m = metrics(w)
  const r = roi(w, inputs)

  const set = (k: keyof RoiInputs) => (e: ChangeEvent<HTMLInputElement>) =>
    setInputs((v) => ({ ...v, [k]: Math.max(0, Number(e.target.value)) }))

  return (
    <>
      <PageHeader
        title="Recall report"
        lede="The same three questions at day 0, day 7 and day 30 — per person, per campaign. This is the page you forward, not the one you admire."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="glass"
            size="md"
            icon={<Download className="size-4" />}
            onClick={() => {
              downloadCsv('imprint-recall-report.csv', reportRows(w))
              toast('Recall report downloaded')
            }}
          >
            Export CSV
          </Button>
          <Button variant="paper" size="md" icon={<Printer className="size-4" />} onClick={() => window.print()}>
            Print / save PDF
          </Button>
        </div>
      </PageHeader>

      <div className="grid min-w-0 gap-5 p-5 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Baseline" value={pct(m.baseline)} sub="before the first lesson" />
          <Stat label="Latest recall" value={pct(m.latest)} sub="most recent checkpoint" tone="leaf" />
          <Stat label="Lift" value={`${m.lift > 0 ? '+' : ''}${Math.round(m.lift)}%`} sub="relative to baseline" tone="leaf" />
          <Stat label="Modules delivered" value={`${m.sent}`} sub={`${m.completion.toFixed(0)}% of the approved sequence`} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
          <Panel title={<span className="text-[14px] font-medium">Retention by campaign</span>} flush>
            <div className="divide-y divide-line">
              {w.campaigns.map((c) => (
                <div key={c.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13.5px] font-medium">{c.subject}</p>
                      <CampaignPill status={c.status} />
                    </div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">{c.channel}</p>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <MiniBar label="Baseline" value={c.baseline} tone="muted" />
                    <MiniBar label="Day 7" value={c.checkpoint7} tone="leaf" />
                    <MiniBar label="Day 30" value={c.checkpoint30} tone="day" />
                  </div>
                </div>
              ))}
            </div>
            <p className="border-t border-line px-5 py-3 text-[11.5px] text-faint">Checkpoints appear once the campaign passes that day. A missing bar is not a zero.</p>
          </Panel>

          <Panel
            title={
              <span className="flex items-center gap-2 text-[14px] font-medium">
                <TrendingUp className="size-4 text-leaf-text" aria-hidden /> Cost of forgetting
              </span>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField label="Sessions / month" value={inputs.sessions} onChange={set('sessions')} />
              <NumberField label="Minutes saved / session" value={inputs.minutes} onChange={set('minutes')} />
              <NumberField label="Loaded hourly cost (€)" value={inputs.hourly} onChange={set('hourly')} />
              <NumberField label="Seat price (€ / month)" value={inputs.seatPrice} onChange={set('seatPrice')} />
            </div>

            <div className="mt-5 grid gap-3 border-t border-line pt-4">
              <Row label="People" value={String(r.members)} />
              <Row label="Hours saved / month" value={`${r.hoursSavedPerMonth.toFixed(1)} h`} />
              <Row label="Annual value recovered" value={currency(r.value)} strong />
              <Row label="Annual cost" value={currency(r.cost)} />
              <Row label="Return" value={r.multiple ? `${r.multiple.toFixed(1)}×` : '—'} strong />
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-faint">
              A deliberately simple model: it counts only the time a lesson replaces, not the cost of the mistake it prevents. Both are editable, so finance can argue with the assumptions rather than the conclusion.
            </p>
          </Panel>
        </div>

        <Panel title={<span className="text-[14px] font-medium">Per person</span>} action={<span className="text-[11.5px] text-faint">n = {w.members.length}</span>} flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-line">
                  {['Name', 'Role', 'Baseline', 'Latest', 'Change', 'Replies'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-mono text-[10px] font-normal uppercase tracking-[0.1em] text-faint">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {w.members.map((p) => {
                  const delta = p.latest === null ? null : p.latest - p.baseline
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 text-[13px]">{p.name}</td>
                      <td className="px-4 py-2.5 text-[12px] text-muted">{p.role}</td>
                      <td className="px-4 py-2.5 font-mono text-[12px] text-muted">{pct(p.baseline)}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-9 font-mono text-[12px]">{p.latest === null ? '—' : pct(p.latest)}</span>
                          <Bar value={p.latest ?? 0} className="w-20" />
                        </div>
                      </td>
                      <td className={`px-4 py-2.5 font-mono text-[12px] ${delta === null ? 'text-faint' : 'text-leaf-text'}`}>{delta === null ? '—' : `+${Math.round(delta)}`}</td>
                      <td className="px-4 py-2.5 font-mono text-[12px] text-muted">{p.replies}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={<span className="text-[14px] font-medium">Where these numbers come from</span>}>
          <dl className="grid gap-4 sm:grid-cols-3">
            <Provenance tone="leaf" label="Observed" body="Recall answers, sends and reads, as they happen. Every row of this is an audit event you can export." />
            <Provenance tone="day" label="Modelled" body="Hours saved and the return above. Your assumptions, editable — argue with them, not with the conclusion." />
            <Provenance tone="neutral" label="Seeded" body="The Northwind Ops workspace and its history ship with the demo. Your team replaces it on day one." />
          </dl>
          <p className="mt-4 border-t border-line pt-3 text-[11.5px] leading-relaxed text-faint">
            The workspace, report and audit trail live in this browser only; nothing is sent to a server. Wire these numbers to a database before quoting them to a customer.
          </p>
        </Panel>
      </div>
    </>
  )
}

function Provenance({ tone, label, body }: { tone: 'leaf' | 'day' | 'neutral'; label: string; body: string }) {
  return (
    <div className="min-w-0">
      <dt>
        <Badge tone={tone}>{label}</Badge>
      </dt>
      <dd className="mt-2 text-[12.5px] leading-relaxed text-muted">{body}</dd>
    </div>
  )
}

function MiniBar({ label, value, tone }: { label: string; value: number | null; tone: 'leaf' | 'day' | 'muted' }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] text-faint">{label}</span>
        <span className="font-mono text-[11.5px]">{value === null ? '—' : pct(value)}</span>
      </div>
      <Bar value={value ?? 0} tone={tone} className="mt-1.5" />
    </div>
  )
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (e: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="grid gap-1">
      <span className="text-[11.5px] text-muted">{label}</span>
      <input type="number" min={0} className="field h-9 text-[13px]" value={value} onChange={onChange} />
    </label>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-[12.5px] text-muted">{label}</span>
      <span className={strong ? 'font-display text-[20px] leading-none' : 'font-mono text-[12.5px]'}>{value}</span>
    </div>
  )
}
