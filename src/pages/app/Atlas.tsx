import { AlertTriangle, ArrowRight, Check, CircleDot, Info, Route, ShieldCheck } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { CHANNELS } from '../../lib/channels'
import { RECIPE } from '../../lib/recipe'
import { useWorkspace } from '../../lib/imprint'
import { observe, verdict } from '../../lib/observer'
import type { Finding, Severity } from '../../lib/observer'
import { PageHeader, Panel } from './ui'

/*
  The Atlas is Killian's bird's-eye view: one page that states the loop, the
  surfaces, the method and the adapters, and then shows the Observer's findings
  against all four. It is generated from the app, not written about the app, so
  it cannot quietly drift out of date.
*/

const LOOP = [
  { n: '01', name: 'Name the subject', where: 'campaign composer', detail: 'Subject, audience, length, voice, channel. The only thing a manager types.', owner: 'Manager' },
  { n: '02', name: 'Recipe drafts the arc', where: 'recipe ' + RECIPE.version, detail: 'Seven layers, one idea per day, angles ordered by subject seed, answer position rotated.', owner: 'Curriculum Smith' },
  { n: '03', name: 'Review every sentence', where: '/app/campaigns/:id', detail: 'Every field editable. A voice change rewrites drafts only — never an approval or a send.', owner: 'Manager' },
  { n: '04', name: 'Sign-off gate', where: 'domain, not button', detail: 'sendNext() refuses without a named reviewer. The UI states the same rule instead of pretending.', owner: 'Trust & Evidence' },
  { n: '05', name: 'Delivery adapter', where: '/api/channels', detail: 'One neutral module; each channel formats it. Seven adapters declared, none wired yet, all say so.', owner: 'Delivery Warden' },
  { n: '06', name: 'The learner answers', where: '/l/:campaign/:module', detail: 'Two-minute lesson, one recall question, no account. The answer is the product.', owner: 'Craft' },
  { n: '07', name: 'Evidence', where: '/app/report · /app/audit', detail: 'Baseline, day 7, day 30, per person, with provenance and an append-only log.', owner: 'Retention Analyst' },
]

const SURFACES = [
  { route: '/', who: 'Buyer', job: 'Earn the meeting: one real lesson, one honest claim, one pilot ask.' },
  { route: '/pricing', who: 'Buyer', job: 'Three tiers, no asterisks, seats rather than logins.' },
  { route: '/app', who: 'Manager', job: 'Today: what is live, what needs review, who has gone quiet.' },
  { route: '/app/campaigns', who: 'Manager', job: 'Every sequence and its state; the only entry to the composer.' },
  { route: '/app/campaigns/:id', who: 'Manager', job: 'The gate, the sequence and the lesson as the learner receives it.' },
  { route: '/app/team', who: 'Manager', job: 'Who is enrolled, on which channel, and who has stopped replying.' },
  { route: '/app/report', who: 'Manager, auditor', job: 'Recall curve with provenance, ROI, CSV. Printable.' },
  { route: '/app/audit', who: 'Auditor', job: 'Append-only evidence: sends, reads, answers, approvals.' },
  { route: '/app/atlas', who: 'Product', job: 'This page: loop, surfaces, recipe, adapters, findings.' },
  { route: '/l/:campaign/:module', who: 'Learner', job: 'One idea, one question, eight seconds to answer. No login, no app.' },
]

const SEVERITY: Record<Severity, { tone: 'danger' | 'day' | 'neutral'; icon: typeof AlertTriangle; label: string }> = {
  blocker: { tone: 'danger', icon: AlertTriangle, label: 'Blocker' },
  warn: { tone: 'day', icon: CircleDot, label: 'Watch' },
  note: { tone: 'neutral', icon: Info, label: 'Known' },
}

export function Atlas() {
  const [w] = useWorkspace()
  const findings = observe(w)
  const v = verdict(findings)

  return (
    <>
      <PageHeader
        title="Atlas"
        lede="The whole system on one page: the loop, the surfaces, the recipe and the adapters — checked against the workspace you are looking at."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={v.blockers ? 'danger' : v.warns ? 'day' : 'leaf'}>{v.label}</Badge>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-faint">
            observer · {findings.length} finding{findings.length === 1 ? '' : 's'}
          </span>
        </div>
      </PageHeader>

      <div className="grid gap-5 p-5 sm:p-8 lg:p-10">
        {/* the loop */}
        <Panel
          title={<span className="text-[14px] font-medium">The loop</span>}
          action={<span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">seven links · no shortcut</span>}
        >
          <ol className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {LOOP.map((s) => (
              <li key={s.n} className="min-w-0 rounded-[14px] border border-line bg-panel-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">{s.n}</span>
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">{s.owner}</span>
                </div>
                <p className="mt-2 text-[13.5px] font-medium leading-snug">{s.name}</p>
                <p className="mt-1 font-mono text-[10.5px] text-leaf-text">{s.where}</p>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">{s.detail}</p>
              </li>
            ))}
          </ol>
        </Panel>

        <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
          {/* recipe */}
          <Panel
            title={<span className="text-[14px] font-medium">The recipe</span>}
            action={
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                v{RECIPE.version} · {RECIPE.released}
              </span>
            }
          >
            <p className="text-[13px] leading-relaxed text-muted">
              Every module passes through all seven layers. Voice and length are surface settings; they never remove a layer. This is the asset a
              competitor cannot copy by reading a lesson.
            </p>
            <ol className="mt-4 grid gap-2">
              {RECIPE.layers.map((l) => (
                <li key={l.id} className="min-w-0 rounded-[12px] border border-line bg-panel-2 px-3.5 py-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[10.5px] text-faint">{String(l.n).padStart(2, '0')}</span>
                    <span className="text-[13px] font-medium">{l.name}</span>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">{l.rule}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-faint">Fails when: {l.failure}</p>
                </li>
              ))}
            </ol>
          </Panel>

          <div className="grid gap-5">
            {/* channels */}
            <Panel
              title={<span className="text-[14px] font-medium">Delivery adapters</span>}
              action={<span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">0 connected · 7 declared</span>}
            >
              <p className="text-[13px] leading-relaxed text-muted">
                A module is written once and stored neutral. Each adapter translates it. Adding a channel is one file and one set of keys — the
                generator, the gate and the report never change.
              </p>
              <ul className="mt-3 divide-y divide-line">
                {CHANNELS.map((c) => (
                  <li key={c.id} className="flex min-w-0 items-start gap-3 py-2.5">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: c.theme.accent }}>
                      {c.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[12.5px] font-medium">{c.label}</span>
                        <span className="rounded-full border border-line px-1.5 py-px font-mono text-[9.5px] uppercase tracking-[0.08em] text-faint">
                          {c.status === 'connected' ? 'connected' : 'modelled'}
                        </span>
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-relaxed text-muted">{c.note}</span>
                      <span className="mt-1 block truncate font-mono text-[10px] text-faint">{c.adapter.env.join(' · ')}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>

            {/* gate */}
            <Panel title={<span className="text-[14px] font-medium">What cannot be bypassed</span>}>
              <ul className="grid gap-2.5">
                {[
                  'No curriculum sign-off, no send — enforced in sendNext(), not just in the button.',
                  'An approved module is never rewritten by a voice change.',
                  'A wrong recall answer inserts a reteach; it never repeats the same lesson.',
                  'Every delivery, read, answer and approval writes an append-only event.',
                  'A channel that is not wired is labelled modelled wherever it appears.',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-leaf-text" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>

        {/* observer */}
        <Panel
          title={<span className="flex items-center gap-2 text-[14px] font-medium">The Observer <Badge tone={v.blockers ? 'danger' : v.warns ? 'day' : 'leaf'}>{v.label}</Badge></span>}
          action={<span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">blockers {v.blockers} · watch {v.warns} · known {v.notes}</span>}
        >
          <p className="text-[13px] leading-relaxed text-muted">
            Every finding below is computed from this workspace or from the marketing copy — evidence first, one action to clear it. If the list is
            empty, the Observer says nothing.
          </p>
          {findings.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 rounded-[12px] border border-leaf/20 bg-leaf-soft px-3.5 py-3 text-[12.5px] text-soft">
              <Check className="size-4 text-leaf-text" aria-hidden /> No loops, stalls or unsupported claims found in this workspace.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2">
              {findings.map((f) => (
                <FindingRow key={f.id} f={f} />
              ))}
            </ul>
          )}
        </Panel>

        {/* surfaces */}
        <Panel title={<span className="flex items-center gap-2 text-[14px] font-medium"><Route className="size-4 text-faint" aria-hidden /> Surfaces</span>} flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">Route</th>
                  <th scope="col" className="px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">Who</th>
                  <th scope="col" className="px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">One job</th>
                </tr>
              </thead>
              <tbody>
                {SURFACES.map((s) => (
                  <tr key={s.route} className="border-b border-line last:border-0">
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-[11.5px] text-soft">{s.route}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-[12px] text-muted">{s.who}</td>
                    <td className="px-3 py-2.5 text-[12px] leading-relaxed text-muted">{s.job}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <p className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-faint">
          Read with <span className="font-mono">docs/AGENT-WORKFLOW.md</span>
          <ArrowRight className="size-3" aria-hidden /> targets, owners and handoffs
          <span className="mx-1">·</span>
          <span className="font-mono">docs/RECIPE.md</span>
          <ArrowRight className="size-3" aria-hidden /> the method in full
        </p>
      </div>
    </>
  )
}

function FindingRow({ f }: { f: Finding }) {
  const s = SEVERITY[f.severity]
  const Icon = s.icon
  return (
    <li className="min-w-0 rounded-[14px] border border-line bg-panel-2 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
          <p className="min-w-0 text-[13px] font-medium leading-snug">{f.title}</p>
        </div>
        <Badge tone={s.tone}>{s.label}</Badge>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-muted">{f.evidence}</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-soft">
        <span className="font-medium">Next:</span> {f.action}
      </p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-faint">{f.area} · {f.agent}</p>
    </li>
  )
}
