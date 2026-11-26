/*
  The Observer — the agent that walks the app ahead of Killian and reports only
  what could turn into a loop, a stall, or a claim the product cannot support.

  It is deliberately boring: every finding is derived from the workspace or the
  marketing copy, carries the evidence that produced it, and names the one action
  that clears it. No scores, no vibes, no invented work. If it finds nothing, it
  says nothing — an observer that always has notes is noise.
*/

import { HERO } from '../content'
import { metrics } from './imprint'
import type { Workspace } from './imprint'
import { channelSpec } from './channels'

export type Severity = 'blocker' | 'warn' | 'note'
export type Area = 'gate' | 'loop' | 'claim' | 'delivery' | 'quality' | 'data'

export type Finding = {
  id: string
  severity: Severity
  area: Area
  title: string
  evidence: string
  action: string
  agent: string
}

const SEVERITY_ORDER: Record<Severity, number> = { blocker: 0, warn: 1, note: 2 }

export function observe(w: Workspace): Finding[] {
  const found: Finding[] = []
  const push = (f: Finding) => found.push(f)

  for (const c of w.campaigns) {
    const approved = c.modules.filter((m) => m.status === 'approved').length
    const sent = c.modules.filter((m) => m.status === 'sent').length
    const drafts = c.modules.filter((m) => m.status === 'draft').length

    // A gate nobody can pass is a loop: the work is done and nothing can happen.
    if (approved > 0 && !c.review) {
      push({
        id: `gate-${c.id}`,
        severity: 'blocker',
        area: 'gate',
        title: `“${c.subject}” has ${approved} approved modules but no sign-off`,
        evidence: 'sendNext() returns unchanged without campaign.review, so the send button can never enable.',
        action: 'Sign the curriculum off, or explain in the UI why it cannot be sent.',
        agent: 'Trust & Evidence',
      })
    }
    if (c.status === 'live' && approved === 0 && drafts > 0) {
      push({
        id: `stall-${c.id}`,
        severity: 'warn',
        area: 'loop',
        title: `“${c.subject}” is live with no approved module queued`,
        evidence: `${sent} of ${c.modules.length} sent, ${drafts} still drafts. Nothing can go out today.`,
        action: 'Approve the next module or pause the campaign.',
        agent: 'Delivery Warden',
      })
    }
    if (c.modules.length !== c.days) {
      push({
        id: `drift-${c.id}`,
        severity: 'warn',
        area: 'data',
        title: `“${c.subject}” says ${c.days} days but holds ${c.modules.length} modules`,
        evidence: 'A reteach insertion changes modules without changing the promise on the campaign card.',
        action: 'Treat days as derived from modules, or reconcile the two.',
        agent: 'Reality Check',
      })
    }

    const titles = new Map<string, number>()
    for (const m of c.modules) {
      const key = m.title.trim().toLowerCase()
      titles.set(key, (titles.get(key) ?? 0) + 1)
    }
    const repeated = [...titles.entries()].filter(([, n]) => n > 1)
    if (repeated.length) {
      push({
        id: `loop-${c.id}`,
        severity: 'warn',
        area: 'loop',
        title: `${repeated.length} repeated lesson title${repeated.length > 1 ? 's' : ''} in “${c.subject}”`,
        evidence: repeated.map(([t, n]) => `“${t}” ×${n}`).join(', '),
        action: 'Vary the angle per day (the recipe rotates angles by subject seed).',
        agent: 'Curriculum Smith',
      })
    }

    // Predictability check: a run of lessons whose correct answer sits in the
    // same slot teaches the test, not the idea.
    if (c.modules.length >= 5) {
      const slots = new Map<number, number>()
      for (const m of c.modules) slots.set(m.recall.answer, (slots.get(m.recall.answer) ?? 0) + 1)
      const [slot, n] = [...slots.entries()].sort((a, b) => b[1] - a[1])[0] ?? [0, 0]
      if (n / c.modules.length > 0.55) {
        push({
          id: `pattern-${c.id}`,
          severity: 'warn',
          area: 'quality',
          title: `Correct answer sits in position ${String.fromCharCode(65 + slot)} in ${n} of ${c.modules.length} lessons`,
          evidence: 'A learner can pass without reading. The quiz stops measuring retrieval.',
          action: 'Rotate the correct option per module (placeAnswer).',
          agent: 'Curriculum Smith',
        })
      }
    }

    for (const m of c.modules) {
      if (new Set(m.recall.options.map((o) => o.trim().toLowerCase())).size !== m.recall.options.length) {
        push({
          id: `dupe-option-${c.id}-${m.id}`,
          severity: 'blocker',
          area: 'quality',
          title: `Duplicate options on day ${m.day} of “${c.subject}”`,
          evidence: 'Two options are the same answer, so one of them is always wrong.',
          action: 'Rewrite the distractors before this module is approved.',
          agent: 'Curriculum Smith',
        })
      }
      if (m.recall.options.length < 3) {
        push({
          id: `thin-${c.id}-${m.id}`,
          severity: 'warn',
          area: 'quality',
          title: `Day ${m.day} of “${c.subject}” has ${m.recall.options.length} options`,
          evidence: 'Fewer than three options is a coin toss, not a retrieval test.',
          action: 'Add a plausible trap option.',
          agent: 'Curriculum Smith',
        })
      }
      if (m.status === 'sent' && !m.sentAt) {
        push({
          id: `nosent-${c.id}-${m.id}`,
          severity: 'warn',
          area: 'data',
          title: `Day ${m.day} is marked sent with no timestamp`,
          evidence: 'The audit trail cannot order an event without a time.',
          action: 'Record sentAt with the delivery receipt.',
          agent: 'Trust & Evidence',
        })
      }
    }

    const spec = channelSpec(c.channel)
    if (spec.status !== 'connected') {
      push({
        id: `channel-${c.id}`,
        severity: 'note',
        area: 'delivery',
        title: `“${c.subject}” delivers on ${spec.label}, which is modelled`,
        evidence: `No ${spec.adapter.vendor} credentials are configured; the app writes delivery events locally and says so.`,
        action: `Set ${spec.adapter.env.join(', ')} and implement the ${spec.label} adapter.`,
        agent: 'Delivery Warden',
      })
    }
  }

  // Orphaned audit rows: a person removed from the team still appears in history.
  const people = new Set(w.members.map((m) => m.name))
  // The workspace owner signs approvals without being enrolled, so they are not an orphan.
  const orphans = new Set(
    w.log.filter((e) => e.member && !people.has(e.member) && e.member !== 'Imprint' && e.member !== w.owner).map((e) => e.member),
  )
  if (orphans.size) {
    push({
      id: 'orphans',
      severity: 'note',
      area: 'data',
      title: `${orphans.size} name${orphans.size > 1 ? 's' : ''} in the audit trail ${orphans.size > 1 ? 'are' : 'is'} no longer on the team`,
      evidence: [...orphans].slice(0, 3).join(', '),
      action: 'Keep the event and mark the person as removed; never rewrite history.',
      agent: 'Trust & Evidence',
    })
  }

  // The headline claim, checked against what the demo can actually show. A claim
  // explicitly labelled as a benchmark is exempt: the rule is that no unlabelled
  // number may pass as measured.
  const headline = HERO.stats.find((s) => s.label.includes('recall') && !s.label.includes('benchmark'))
  const m = metrics(w)
  if (headline && m.baseline > 0) {
    const claimed = Number.parseFloat(headline.value)
    const measured = m.baseline ? m.latest / m.baseline : 0
    if (Number.isFinite(claimed) && measured > 0 && measured + 0.05 < claimed) {
      push({
        id: 'claim-hero',
        severity: 'note',
        area: 'claim',
        title: `The landing page claims ${headline.value} ${headline.label}; this workspace shows ${measured.toFixed(1)}×`,
        evidence: `Baseline ${Math.round(m.baseline)}% → latest ${Math.round(m.latest)}% across ${m.members} people.`,
        action: 'Label the headline as a benchmark from pilots, or show the figure this workspace produces.',
        agent: 'Reality Check',
      })
    }
  }

  const silent = w.members.filter((x) => x.latest === null && x.replies === 0).length
  if (silent) {
    push({
      id: 'silent',
      severity: 'note',
      area: 'loop',
      title: `${silent} of ${w.members.length} people have no recall signal at all`,
      evidence: 'No reply and no checkpoint. The report cannot tell "not started" from "not engaged".',
      action: 'Count them as unstarted, not as a zero score.',
      agent: 'Retention Analyst',
    })
  }

  return found.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
}

export function verdict(findings: Finding[]) {
  const blockers = findings.filter((f) => f.severity === 'blocker').length
  const warns = findings.filter((f) => f.severity === 'warn').length
  const notes = findings.filter((f) => f.severity === 'note').length
  const label = blockers ? 'Not shippable' : warns ? 'Shippable with named risks' : notes ? 'Clean, with known limits' : 'No findings'
  return { blockers, warns, notes, label }
}
