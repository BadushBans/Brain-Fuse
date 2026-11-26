import { useMemo, useState } from 'react'
import { Download, FileCheck2, Search, ShieldCheck } from 'lucide-react'

import { Badge } from '../../components/Badge'
import type { Tone } from '../../components/Badge'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'
import { auditRows, downloadCsv, prettyDateTime, useWorkspace } from '../../lib/imprint'
import type { AuditEvent, EventKind } from '../../lib/imprint'
import { PageHeader, Panel, Stat } from './ui'

const EVENT_TONE: Record<EventKind, Tone> = {
  sent: 'leaf',
  delivered: 'neutral',
  read: 'neutral',
  replied: 'leaf',
  answered: 'leaf',
  missed: 'day',
  approved: 'leaf',
  adapted: 'day',
}

const FILTERS: { value: 'all' | EventKind; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'sent', label: 'Sent' },
  { value: 'read', label: 'Read' },
  { value: 'replied', label: 'Replied' },
  { value: 'missed', label: 'Missed' },
  { value: 'approved', label: 'Approvals' },
  { value: 'adapted', label: 'Adaptive' },
]

export function Audit() {
  const [w] = useWorkspace()
  const toast = useToast()
  const [filter, setFilter] = useState<'all' | EventKind>('all')
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return w.log.filter((e) => (filter === 'all' || e.event === filter) && (!q || `${e.member} ${e.detail} ${e.channel}`.toLowerCase().includes(q)))
  }, [w.log, filter, query])

  const counts = useMemo(() => {
    const c = { sent: 0, replied: 0, approved: 0, missed: 0 }
    for (const e of w.log) {
      if (e.event === 'sent') c.sent += 1
      if (e.event === 'replied' || e.event === 'answered') c.replied += 1
      if (e.event === 'approved') c.approved += 1
      if (e.event === 'missed') c.missed += 1
    }
    return c
  }, [w.log])

  return (
    <>
      <PageHeader
        title="Audit trail"
        lede="Every send, read, reply, approval and adaptation, append-only. This is the file you hand to compliance instead of a screenshot."
      >
        <Button
          variant="paper"
          size="md"
          icon={<Download className="size-4" />}
          onClick={() => {
            downloadCsv('imprint-audit-trail.csv', auditRows(w))
            toast(`Exported ${w.log.length} events`)
          }}
        >
          Export evidence
        </Button>
      </PageHeader>

      <div className="grid min-w-0 gap-5 p-5 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Events on record" value={w.log.length} sub="append-only, newest first" />
          <Stat label="Messages sent" value={counts.sent} sub="across every campaign" />
          <Stat label="Learner replies" value={counts.replied} sub="recall answers received" />
          <Stat label="Approvals" value={counts.approved} sub="named reviewer, timestamped" tone="leaf" />
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-[18px] border border-line bg-panel p-4 shadow-card">
          <label className="grid flex-1 gap-1 min-w-[200px]">
            <span className="text-[11.5px] text-muted">Search person or detail</span>
            <span className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-faint" aria-hidden />
              <input className="field h-9 pl-8 text-[13px]" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Amara, day 3, WhatsApp…" />
            </span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${filter === f.value ? 'border-leaf/40 bg-leaf-soft text-leaf-text' : 'border-line text-muted hover:text-fg'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="ml-auto font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">{rows.length} shown</p>
        </div>

        <Panel flush>
          <div className="max-h-[62vh] overflow-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="sticky top-0 z-10 bg-panel">
                <tr className="border-b border-line">
                  {['When', 'Event', 'Person', 'Day', 'Channel', 'Detail'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-mono text-[10px] font-normal uppercase tracking-[0.1em] text-faint">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.slice(0, 250).map((e) => (
                  <Row key={e.id} event={e} />
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="px-4 py-10 text-center text-[13px] text-muted">No events match this filter.</p>}
            {rows.length > 250 && <p className="border-t border-line px-4 py-3 text-[11.5px] text-faint">Showing the 250 most recent of {rows.length}. Export the CSV for the full trail.</p>}
          </div>
        </Panel>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-[18px] border border-line bg-panel p-5">
            <p className="flex items-center gap-2 text-[13.5px] font-medium">
              <ShieldCheck className="size-4 text-leaf-text" aria-hidden /> What this proves
            </p>
            <ul className="mt-3 grid gap-2 text-[12.5px] leading-relaxed text-muted">
              <li>· Who approved which lesson, and when, before it reached staff.</li>
              <li>· That each person on the roster was sent each day, on the channel they were assigned.</li>
              <li>· That the sequence adapted after a wrong answer, and why.</li>
            </ul>
          </div>
          <div className="rounded-[18px] border border-line bg-panel p-5">
            <p className="flex items-center gap-2 text-[13.5px] font-medium">
              <FileCheck2 className="size-4 text-leaf-text" aria-hidden /> What it does not prove yet
            </p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
              This demo keeps the log in your browser. A production evidence pack would store it in D1 with per-tenant retention, signed export and read receipts from the WhatsApp Business API or Microsoft Graph. The columns are already the ones you need.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

function Row({ event: e }: { event: AuditEvent }) {
  return (
    <tr className="hover:bg-panel-2">
      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-faint">{prettyDateTime(e.at)}</td>
      <td className="px-4 py-2.5">
        <Badge tone={EVENT_TONE[e.event]}>{e.event}</Badge>
      </td>
      <td className="px-4 py-2.5 text-[12.5px]">{e.member}</td>
      <td className="px-4 py-2.5 font-mono text-[11.5px] text-muted">{e.day || '—'}</td>
      <td className="px-4 py-2.5 text-[11.5px] capitalize text-muted">{e.channel}</td>
      <td className="max-w-[360px] truncate px-4 py-2.5 text-[12px] text-muted">{e.detail}</td>
    </tr>
  )
}
