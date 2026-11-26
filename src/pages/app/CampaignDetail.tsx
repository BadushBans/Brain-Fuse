import { useEffect, useState } from 'react'
import { ArrowLeft, Check, CircleAlert, Eye, RotateCcw, Send, ShieldCheck, Sparkles, Users } from 'lucide-react'

import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Input, Select, Textarea } from '../../components/Field'
import { LessonMessage } from '../../components/LessonMessage'
import { useToast } from '../../components/Toast'
import {
  CHANNEL_LABEL,
  STATUS_LABEL,
  TONE_LABEL,
  approveAll,
  pct,
  prettyDateTime,
  recordRecall,
  sendNext,
  setTone,
  signOff,
  toggleApproval,
  updateModule,
  useWorkspace,
} from '../../lib/imprint'
import type { Module, Tone } from '../../lib/imprint'
import type { Channel } from '../../lib/channels'
import { RECIPE } from '../../lib/recipe'
import { Link } from '../../lib/router'
import { CampaignPill, Empty, ModulePill, PageHeader, Panel } from './ui'

export function CampaignDetail({ id }: { id: string }) {
  const [w, setW] = useWorkspace()
  const toast = useToast()
  const campaign = w.campaigns.find((c) => c.id === id)
  const [selectedId, setSelectedId] = useState<string | null>(campaign?.modules[0]?.id ?? null)

  const selected = campaign?.modules.find((m) => m.id === selectedId) ?? campaign?.modules[0] ?? null

  if (!campaign) {
    return (
      <>
        <PageHeader title="Campaign not found" lede="It may have been deleted when the demo was reset." />
        <div className="p-5 sm:p-8 lg:p-10">
          <Link href="/app/campaigns" className="btn btn-glass btn-md">
            <ArrowLeft className="size-4" aria-hidden /> Back to campaigns
          </Link>
        </div>
      </>
    )
  }

  const approved = campaign.modules.filter((m) => m.status === 'approved')
  const drafts = campaign.modules.filter((m) => m.status === 'draft')
  const next = approved[0]

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {campaign.subject}
            <CampaignPill status={campaign.status} />
          </span>
        }
        lede={
          <>
            {campaign.audience} · {CHANNEL_LABEL[campaign.channel]} · {campaign.days} days · {TONE_LABEL[campaign.tone]} voice ·{' '}
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-faint">
              recipe {campaign.recipe?.version ?? RECIPE.version} · {campaign.recipe?.fingerprint ?? '—'}
            </span>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/app/campaigns" className="btn btn-ghost btn-sm">
            <ArrowLeft className="size-3.5" aria-hidden /> All campaigns
          </Link>
          <Link href={`/l/${campaign.id}/${next?.id ?? campaign.modules[0]?.id ?? ''}`} className="btn btn-ghost btn-sm">
            <Eye className="size-3.5" aria-hidden /> Learner view
          </Link>
          <Button variant="glass" size="md" onClick={() => setW(approveAll(w, campaign.id))} disabled={drafts.length === 0} icon={<Check className="size-4" />}>
            Approve {drafts.length || 'all'} drafts
          </Button>
                    <Button
            variant="leaf"
            size="md"
            disabled={!next || !campaign.review}
            icon={<Send className="size-4" />}
            onClick={() => {
              setW(sendNext(w, campaign.id))
              toast(next ? `Day ${next.day} sent to ${w.members.length} people` : 'Nothing approved to send')
            }}
          >
            Send {next ? `day ${next.day}` : 'next'}
          </Button>
        </div>
      </PageHeader>

      <div className="grid gap-5 p-5 sm:p-8 lg:p-10">
        {/* review record / sign-off */}
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[18px] border border-line bg-panel p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">The gate</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
                  {approved.length} of {campaign.modules.length} modules are approved. {campaign.review ? 'A reviewer has signed off the curriculum.' : 'No reviewer has signed off this curriculum yet.'}
                </p>
                {!campaign.review && (
                  <p className="mt-2 text-[12.5px] leading-relaxed text-day">Sending stays locked until a named reviewer signs the curriculum off below. Approving modules on their own is not permission to message the team.</p>
                )}
              </div>
              <div className="flex gap-2">
                {(['direct', 'warm', 'playful'] as Tone[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setW(setTone(w, campaign.id, t))
                      toast(`Drafts regenerated in a ${TONE_LABEL[t].toLowerCase()} voice. Sent modules untouched.`)
                    }}
                    className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${campaign.tone === t ? 'border-leaf/40 bg-leaf-soft text-leaf-text' : 'border-line text-muted hover:text-fg'}`}
                  >
                    {TONE_LABEL[t]}
                  </button>
                ))}
              </div>
            </div>
            {campaign.review ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-leaf/20 bg-leaf-soft p-3">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf-text" aria-hidden />
                <p className="text-[12.5px] leading-relaxed text-soft">
                  Signed off by <span className="font-medium">{campaign.review.reviewer}</span>, {campaign.review.role} · {prettyDateTime(campaign.review.at)}. Recorded in the audit trail.
                </p>
              </div>
            ) : (
              <SignOff campaignId={campaign.id} onDone={(name, role) => { setW(signOff(w, campaign.id, name, role)); toast('Curriculum signed off') }} />
            )}
          </div>

          <div className="rounded-[18px] border border-line bg-panel p-5 shadow-card">
            <p className="eyebrow">The numbers so far</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <Figure value={campaign.baseline ? pct(campaign.baseline) : '—'} label="baseline" />
              <Figure value={campaign.checkpoint7 !== null ? pct(campaign.checkpoint7) : '—'} label="day 7" />
              <Figure value={campaign.checkpoint30 !== null ? pct(campaign.checkpoint30) : '—'} label="day 30" />
            </div>
            <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-faint">
              <Users className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Measured on the same three questions at each checkpoint, across {w.members.length} people.
            </p>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[330px_1fr]">
          {/* sequence */}
          <Panel title={<span className="text-[14px] font-medium">The sequence</span>} action={<Badge tone="neutral">{campaign.modules.length} days</Badge>} flush className="self-start">
            <ol className="max-h-[70vh] divide-y divide-line overflow-y-auto">
              {campaign.modules.map((m) => {
                const on = m.id === selected?.id
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      aria-current={on ? 'true' : undefined}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${on ? 'bg-leaf-soft' : 'hover:bg-panel-2'}`}
                    >
                      <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border font-mono text-[10.5px] ${m.adaptive ? 'border-day/30 bg-day-soft text-day' : 'border-line bg-panel-2 text-muted'}`}>
                        {m.day}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-medium leading-snug">{m.title}</span>
                        <span className="mt-1 flex items-center gap-1.5">
                          <ModulePill module={m} />
                          {m.adaptive && <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-day">adaptive</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </Panel>

          {/* selected module */}
          <div className="grid gap-5">
            {!selected ? (
              <Empty title="No modules" body="This campaign has no modules yet." />
            ) : (
              <ModuleWorkspace
                key={selected.id}
                campaignId={campaign.id}
                module={selected}
                channel={campaign.channel}
                totalDays={campaign.modules.length}
                onSave={(patch) => {
                  setW(updateModule(w, campaign.id, selected.id, patch))
                  toast('Module saved')
                }}
                onToggle={() => {
                  setW(toggleApproval(w, campaign.id, selected.id))
                  toast(selected.status === 'approved' ? 'Approval removed — back to draft' : 'Module approved')
                }}
                onRecall={(correct) => {
                  setW(recordRecall(w, campaign.id, selected.id, correct))
                  toast(correct ? 'Answer recorded as correct' : 'Answer recorded wrong — a reteach module was inserted')
                }}
              />
            )}
          </div>
        </div>
      </div>
    </>
  )
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-[24px] leading-none">{value}</p>
      <p className="mt-1 text-[10.5px] uppercase tracking-[0.1em] text-faint">{label}</p>
    </div>
  )
}

function SignOff({ campaignId, onDone }: { campaignId: string; onDone: (name: string, role: string) => void }) {
  const [name, setName] = useState('Maya Andersen')
  const [role, setRole] = useState('Head of Operations')
  return (
    <form
      className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-day/25 bg-day-soft p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onDone(name.trim(), role.trim() || 'Manager')
      }}
    >
      <div className="grid flex-1 gap-1">
        <label htmlFor={`rev-name-${campaignId}`} className="text-[11px] text-muted">Reviewer</label>
        <input id={`rev-name-${campaignId}`} className="field h-9 text-[12.5px]" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid flex-1 gap-1">
        <label htmlFor={`rev-role-${campaignId}`} className="text-[11px] text-muted">Role</label>
        <input id={`rev-role-${campaignId}`} className="field h-9 text-[12.5px]" value={role} onChange={(e) => setRole(e.target.value)} />
      </div>
      <Button type="submit" size="sm" variant="paper" icon={<Check className="size-3.5" />}>
        Sign off
      </Button>
    </form>
  )
}

function ModuleWorkspace({
  campaignId,
  module: m,
  channel,
  totalDays,
  onSave,
  onToggle,
  onRecall,
}: {
  campaignId: string
  module: Module
  channel: Channel
  totalDays: number
  onSave: (patch: Partial<Module>) => void
  onToggle: () => void
  onRecall: (correct: boolean) => void
}) {
  const [draft, setDraft] = useState(m)
  useEffect(() => setDraft(m), [m])

  const set = <K extends keyof Module>(k: K, v: Module[K]) => setDraft((d) => ({ ...d, [k]: v }))
  const setOption = (i: number, v: string) => setDraft((d) => ({ ...d, recall: { ...d.recall, options: d.recall.options.map((o, j) => (j === i ? v : o)) } }))
  const dirty = JSON.stringify(draft) !== JSON.stringify(m)

  return (
    <>
      {m.adaptive && (
        <div className="flex items-start gap-2.5 rounded-[14px] border border-day/25 bg-day-soft px-4 py-3">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-day" aria-hidden />
          <p className="text-[12.5px] leading-relaxed text-soft">
            <span className="font-medium">Adaptive module.</span> {m.adaptive.reason}. It was inserted after day {m.adaptive.fromDay} and approved like any other module.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-faint">Day {m.day}</span>
          <ModulePill module={m} />
          <span className="text-[11.5px] text-faint">{STATUS_LABEL[m.status]}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant={m.status === 'approved' ? 'danger' : 'leaf'} disabled={m.status === 'sent'} onClick={onToggle} icon={m.status === 'approved' ? <RotateCcw className="size-3.5" /> : <Check className="size-3.5" />}>
            {m.status === 'approved' ? 'Withdraw approval' : m.status === 'sent' ? 'Already sent' : 'Approve module'}
          </Button>
          <Button size="sm" variant="paper" disabled={!dirty} onClick={() => onSave(draft)}>
            Save changes
          </Button>
        </div>
      </div>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,380px)_1fr]">
        <div>
          <LessonMessage module={draft} channel={channel} totalDays={totalDays} />
          <div className="mt-3 rounded-[14px] border border-line bg-panel p-4">
            <p className="eyebrow">Simulate a reply</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              A wrong answer inserts a reteach module after this day and renumbers the rest. This is the adaptivity, live.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="glass" onClick={() => onRecall(true)} icon={<Check className="size-3.5" />}>
                Answer correct
              </Button>
              <Button size="sm" variant="danger" onClick={() => onRecall(false)} icon={<CircleAlert className="size-3.5" />}>
                Answer wrong
              </Button>
            </div>
          </div>
        </div>

        <Panel
          title={<span className="text-[14px] font-medium">Edit the copy</span>}
          action={
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
              {dirty ? 'unsaved changes' : 'saved'}
            </span>
          }
        >
          <div className="grid gap-4">
            <Input label="Title" value={draft.title} onChange={(e) => set('title', e.target.value)} />
            <Textarea label="Hook" className="[&_textarea]:min-h-[70px]" value={draft.hook} onChange={(e) => set('hook', e.target.value)} hint="A scene from their working day." />
            <Textarea label="One idea" className="[&_textarea]:min-h-[64px]" value={draft.idea} onChange={(e) => set('idea', e.target.value)} />
            <Textarea label="Story" className="[&_textarea]:min-h-[120px]" value={draft.story} onChange={(e) => set('story', e.target.value)} hint="Named person, real decision, a cost." />
            <Input label="Comparison" value={draft.comparison} onChange={(e) => set('comparison', e.target.value)} />
            <div className="rounded-xl border border-line bg-panel-2 p-4">
              <p className="eyebrow">Recall question</p>
              <div className="mt-3 grid gap-3">
                <Input label="Question" value={draft.recall.question} onChange={(e) => setDraft((d) => ({ ...d, recall: { ...d.recall, question: e.target.value } }))} />
                <div className="grid gap-2 sm:grid-cols-2">
                  {draft.recall.options.map((o, i) => (
                    <Input key={i} label={`Option ${i + 1}`} value={o} onChange={(e) => setOption(i, e.target.value)} />
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select label="Correct option" value={String(draft.recall.answer)} onChange={(e) => setDraft((d) => ({ ...d, recall: { ...d.recall, answer: Number(e.target.value) } }))}>
                    {draft.recall.options.map((o, i) => (
                      <option key={i} value={i}>
                        {i + 1}. {o.slice(0, 40)}
                      </option>
                    ))}
                  </Select>
                  <Input label="Why it matters" value={draft.recall.why} onChange={(e) => setDraft((d) => ({ ...d, recall: { ...d.recall, why: e.target.value } }))} />
                </div>
              </div>
            </div>
            <Input label="Tomorrow's thread" value={draft.thread} onChange={(e) => set('thread', e.target.value)} />
            <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-faint">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Edits to an approved module are saved immediately. Approvals are per campaign ({campaignId.slice(0, 8)}…) and recorded with a timestamp.
            </p>
          </div>
        </Panel>
      </div>
    </>
  )
}
