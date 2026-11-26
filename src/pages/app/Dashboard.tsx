import { ArrowRight, Check, CircleAlert, Clock3, Plus, Send, Sparkles } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { Button, ButtonLink } from '../../components/Button'
import { prettyDateTime, prettyDate, useWorkspace, metrics, pct, sendNext, CHANNEL_LABEL } from '../../lib/imprint'
import { Link } from '../../lib/router'
import { useToast } from '../../components/Toast'
import { Bar, CampaignPill, PageHeader, Panel, Stat } from './ui'

export function Dashboard() {
  const [w, setW] = useWorkspace()
  const toast = useToast()
  const m = metrics(w)
  const inReview = w.campaigns.filter((c) => c.status === 'review')
  const live = w.campaigns.filter((c) => c.status === 'live')
  const nextUp = live[0] ? live[0].modules.find((x) => x.status === 'approved') : undefined
  const quiet = w.members.filter((x) => (x.latest ?? 0) < 65).sort((a, b) => (a.latest ?? 0) - (b.latest ?? 0)).slice(0, 4)
  const approvedModules = w.campaigns.flatMap((c) => c.modules).filter((x) => x.status !== 'draft').length
  const totalModules = w.campaigns.flatMap((c) => c.modules).length

  return (
    <>
      <PageHeader
        title={`Good morning, ${w.owner.split(' ')[0]}`}
        lede={`${w.org} · ${w.members.length} people learning · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`}
      >
        <ButtonLink href="/app/campaigns?new=1" variant="leaf" size="md" icon={<Plus className="size-4" />}>
          New campaign
        </ButtonLink>
      </PageHeader>

      <div className="grid gap-5 p-5 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Team recall" value={pct(m.latest)} sub={`${Math.round(m.lift)}% higher than the baseline check`} tone="leaf" />
          <Stat label="Live campaigns" value={m.active} sub={`${m.sent} of ${m.total} modules delivered`} />
          <Stat label="Approved curriculum" value={pct((approvedModules / Math.max(1, totalModules)) * 100)} sub={`${approvedModules} of ${totalModules} modules signed off`} />
          <Stat label="Need a nudge" value={m.disengaged} sub="people under 65% or with fewer than 6 replies" tone="day" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
          <Panel
            title={
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium">In flight</span>
                <Badge tone="leaf">{live.length}</Badge>
              </div>
            }
            action={<Link href="/app/campaigns" className="text-[12.5px] text-muted hover:text-fg">All campaigns</Link>}
            flush
          >
            {live.length === 0 && <p className="p-5 text-[13.5px] text-muted">No campaign is live. Create one and approve its first modules.</p>}
            <ul className="divide-y divide-line">
              {live.map((c) => {
                const sent = c.modules.filter((x) => x.status === 'sent').length
                const approved = c.modules.filter((x) => x.status !== 'draft').length
                return (
                  <li key={c.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/app/campaigns/${c.id}`} className="truncate font-display text-[20px] leading-tight hover:text-leaf-text">
                            {c.subject}
                          </Link>
                          <CampaignPill status={c.status} />
                        </div>
                        <p className="mt-1 text-[12.5px] text-muted">
                          {c.audience} · {CHANNEL_LABEL[c.channel]} · {c.days} days
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-[24px] leading-none">{sent}<span className="text-[14px] text-faint">/{c.modules.length}</span></p>
                        <p className="mt-1 text-[11px] text-faint">days sent</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Bar value={(sent / Math.max(1, c.modules.length)) * 100} />
                      <div className="mt-2 flex justify-between text-[11.5px] text-faint">
                        <span>{approved} approved</span>
                        <span>next send {c.modules.find((x) => x.status === 'approved')?.day ?? '—'}</span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            {live[0] && nextUp && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-panel-2 px-5 py-3.5">
                <p className="flex items-center gap-2 text-[12.5px] text-muted">
                  <Send className="size-3.5 text-leaf-text" aria-hidden />
                  Next: <span className="text-fg">Day {nextUp.day} · {nextUp.title}</span>
                </p>
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => {
                    setW(sendNext(w, live[0].id))
                    toast(`Day ${nextUp.day} sent to ${w.members.length} people`)
                  }}
                >
                  Send now
                </Button>
              </div>
            )}
          </Panel>

          <div className="grid gap-5">
            <Panel
              title={
                <span className="flex items-center gap-2 text-[14px] font-medium">
                  <CircleAlert className="size-4 text-day" aria-hidden /> Needs your review
                </span>
              }
              action={<Badge tone="day">{inReview.length}</Badge>}
              flush
            >
              {inReview.length === 0 && <p className="p-5 text-[13.5px] text-muted">Nothing waiting. Every draft has a reviewer.</p>}
              <ul className="divide-y divide-line">
                {inReview.map((c) => {
                  const approved = c.modules.filter((x) => x.status !== 'draft').length
                  return (
                    <li key={c.id} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="min-w-0 flex-1">
                        <Link href={`/app/campaigns/${c.id}`} className="block truncate text-[13.5px] font-medium hover:text-leaf-text">
                          {c.subject}
                        </Link>
                        <p className="mt-0.5 text-[11.5px] text-faint">
                          {approved}/{c.modules.length} approved · created {prettyDate(c.createdAt)}
                        </p>
                      </div>
                      <Link href={`/app/campaigns/${c.id}`} aria-label={`Review ${c.subject}`} className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-fg">
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </Panel>

            <Panel title={<span className="text-[14px] font-medium">People to check in on</span>} flush>
              <ul className="divide-y divide-line">
                {quiet.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="grid size-7 place-items-center rounded-full bg-raised text-[10.5px] font-semibold text-soft">{initialsOf(p.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{p.name}</p>
                      <p className="truncate text-[11px] text-faint">{p.role}</p>
                    </div>
                    <span className="font-mono text-[11.5px] text-day">{pct(p.latest ?? 0)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
          <Panel
            title={
              <span className="flex items-center gap-2 text-[14px] font-medium">
                <Sparkles className="size-4 text-leaf-text" aria-hidden /> The number to forward
              </span>
            }
          >
            <div className="grid gap-4">
              <BarRow label="Baseline · day 0" value={Math.round(m.baseline)} tone="muted" />
              <BarRow label="Now · latest recall check" value={Math.round(m.latest)} tone="leaf" />
              <BarRow label="Target · day 30" value={75} tone="day" />
              <p className="text-[12.5px] leading-relaxed text-muted">
                {m.members} people, {m.replies} replies so far. The day-30 check is what tells you whether this was a campaign or a habit.
              </p>
              <Link href="/app/report" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-leaf-text hover:underline">
                Open the recall report <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </Panel>

          <Panel
            title={<span className="text-[14px] font-medium">Evidence log</span>}
            action={<Link href="/app/audit" className="text-[12.5px] text-muted hover:text-fg">Full trail</Link>}
            flush
          >
            <ul className="divide-y divide-line">
              {w.log.slice(0, 7).map((e) => (
                <li key={e.id} className="flex items-start gap-3 px-5 py-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-panel-2 text-faint">
                    {e.event === 'approved' ? <Check className="size-3" aria-hidden /> : e.event === 'sent' || e.event === 'delivered' ? <Send className="size-3" aria-hidden /> : <Clock3 className="size-3" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px]">
                      <span className="font-medium">{e.member}</span> · {e.event}
                      {e.day ? ` · day ${e.day}` : ''}
                    </p>
                    <p className="truncate text-[11px] text-faint">{e.detail}</p>
                  </div>
                  <span className="whitespace-nowrap font-mono text-[10px] text-faint">{prettyDateTime(e.at)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

function BarRow({ label, value, tone }: { label: string; value: number; tone: 'leaf' | 'day' | 'muted' }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] text-muted">{label}</span>
        <span className="font-display text-[16px]">{value}%</span>
      </div>
      <Bar value={value} tone={tone} className="mt-1.5" />
    </div>
  )
}

export function initialsOf(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
