import { useEffect, useState } from 'react'
import { ArrowLeft, Check, CheckCircle2, CircleAlert, Pause, Play, ShieldCheck } from 'lucide-react'

import { Badge } from '../components/Badge'
import { Logo } from '../components/Logo'
import { CHANNEL_LABEL, recordRecall, useWorkspace } from '../lib/imprint'
import type { Campaign, Module } from '../lib/imprint'
import { Link } from '../lib/router'

/*
  What the learner actually sees. One lesson, one question, no account. The
  answer is written back into the workspace — audit event, replies, recall — so
  the manager's report reflects a real reply rather than a simulation.

  Reachable at /l/:campaignId/:moduleId. Managers open it from the curriculum
  editor to check the copy on a phone-sized screen before approving it.
*/

export function Learner({ campaignId, moduleId }: { campaignId: string; moduleId: string }) {
  const [w, setW] = useWorkspace()
  const [choice, setChoice] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  const campaign = w.campaigns.find((c) => c.id === campaignId)
  const lesson = campaign?.modules.find((m) => m.id === moduleId) ?? campaign?.modules[0]
  const learner = w.members[0]

  // Stop narration if the page goes away mid-sentence.
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  if (!campaign || !lesson) {
    return (
      <div className="grid min-h-svh place-items-center bg-bg px-5">
        <div className="max-w-sm text-center">
          <Logo withName />
          <h1 className="mt-6 text-[26px] leading-tight">This lesson is no longer available</h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
            The campaign may have been removed, or the demo workspace was reset.
          </p>
          <Link href="/app/campaigns" className="btn btn-paper btn-md mt-6">
            <ArrowLeft className="size-4" aria-hidden /> Back to campaigns
          </Link>
        </div>
      </div>
    )
  }

  const correct = lesson.recall.answer
  const right = choice === correct

  const narrate = () => {
    if (typeof window.speechSynthesis === 'undefined') return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(`${lesson.title}. ${lesson.hook} ${lesson.idea} ${lesson.story} ${lesson.comparison}`)
    utterance.rate = 0.97
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  const answer = () => {
    if (choice === null || submitted) return
    setSubmitted(true)
    setW(recordRecall(w, campaign.id, lesson.id, choice === correct, learner?.name))
  }

  return (
    <div className="min-h-svh bg-bg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[640px] items-center justify-between gap-3 px-4">
          <Logo withName />
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{CHANNEL_LABEL[campaign.channel]}</Badge>
            <Link href={`/app/campaigns/${campaign.id}`} className="btn btn-ghost btn-sm">
              <ArrowLeft className="size-3.5" aria-hidden /> Back
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[640px] px-4 pb-20 pt-5">
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
          Learner view · {campaign.subject} · day {lesson.day} of {campaign.modules.length}
        </p>

        <div className={campaign.channel === 'whatsapp' ? 'mt-4 rounded-[18px] bg-[#efeae2] p-3' : 'mt-4 rounded-[18px] bg-[#f1f0fb] p-3'}>
          <LessonCard lesson={lesson} campaign={campaign} speaking={speaking} onNarrate={narrate} />
          <RecallCard
            lesson={lesson}
            choice={choice}
            submitted={submitted}
            right={right}
            onChoose={setChoice}
            onSubmit={answer}
            reviewer={campaign.review?.reviewer ?? w.owner}
          />
        </div>

        <p className="mt-4 flex items-start justify-center gap-2 px-4 text-center text-[11px] leading-relaxed text-faint">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Reading as {learner?.name ?? 'a team member'}. Real learners get this on {CHANNEL_LABEL[campaign.channel]} at 08:00 local time — no app, no password.
        </p>

        <DayRail modules={campaign.modules} current={lesson.day} />
      </main>
    </div>
  )
}

function LessonCard({ lesson, campaign, speaking, onNarrate }: { lesson: Module; campaign: Campaign; speaking: boolean; onNarrate: () => void }) {
  return (
    <article className="rounded-[14px] rounded-tl-[4px] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          {campaign.review ? 'Reviewed' : 'Preview'} · {campaign.owner}
        </p>
        <button
          type="button"
          onClick={onNarrate}
          aria-pressed={speaking}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[11.5px] font-medium text-soft transition-colors hover:bg-panel-2"
        >
          {speaking ? <Pause className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
          {speaking ? 'Stop' : 'Listen'}
        </button>
      </div>

      <h1 className="mt-3 font-display text-[24px] leading-tight tracking-[-0.02em]">{lesson.title}</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-soft">{lesson.hook}</p>
      <p className="mt-3 border-l-2 border-[#3538b8] pl-3 text-[14px] font-medium leading-relaxed">{lesson.idea}</p>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">{lesson.story}</p>
      <p className="mt-3 text-[13.5px] italic leading-relaxed text-muted">{lesson.comparison}</p>
      <p className="mt-3 text-[12.5px] text-faint">{lesson.thread}</p>
    </article>
  )
}

function RecallCard({
  lesson,
  choice,
  submitted,
  right,
  onChoose,
  onSubmit,
  reviewer,
}: {
  lesson: Module
  choice: number | null
  submitted: boolean
  right: boolean
  onChoose: (i: number) => void
  onSubmit: () => void
  reviewer: string
}) {
  return (
    <section className="mt-3 rounded-[14px] rounded-tl-[4px] bg-white p-4 shadow-sm" aria-labelledby="recall-heading">
      <p className="eyebrow" id="recall-heading">
        Recall · one question
      </p>
      <p className="mt-2 text-[14px] font-medium leading-snug">{lesson.recall.question}</p>

      <div role="radiogroup" aria-labelledby="recall-heading" className="mt-3 grid gap-2">
        {lesson.recall.options.map((option, i) => {
          const selected = choice === i
          const isAnswer = i === lesson.recall.answer
          const state = !submitted
            ? selected
              ? ' border-[#3538b8] bg-leaf-soft'
              : ' border-line bg-panel-2 hover:border-line-strong'
            : isAnswer
              ? ' border-[#1f7a4d]/40 bg-[#eaf6ef]'
              : selected
                ? ' border-danger/35 bg-danger-soft'
                : ' border-line bg-panel-2 opacity-70'
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={submitted}
              onClick={() => onChoose(i)}
              className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] leading-snug transition-colors${state}`}
            >
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-line-strong">
                {submitted && isAnswer ? (
                  <Check className="size-2.5 text-[#1f7a4d]" strokeWidth={3} aria-hidden />
                ) : selected ? (
                  <span className="size-2 rounded-full bg-[#3538b8]" />
                ) : null}
              </span>
              {option}
            </button>
          )
        })}
      </div>

      {!submitted ? (
        <button type="button" onClick={onSubmit} disabled={choice === null} className="btn btn-leaf btn-md mt-3 w-full">
          Send answer
        </button>
      ) : (
        <div
          className={`mt-3 rounded-xl border px-3 py-3 ${right ? 'border-[#1f7a4d]/30 bg-[#eaf6ef]' : 'border-day/30 bg-day-soft'}`}
          role="status"
        >
          <p className="flex items-center gap-2 text-[13px] font-medium">
            {right ? <CheckCircle2 className="size-4 text-[#1f7a4d]" aria-hidden /> : <CircleAlert className="size-4 text-day" aria-hidden />}
            {right ? 'Right. That is the one.' : 'Not quite — here is the idea again.'}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-soft">{lesson.recall.why}</p>
          <p className="mt-2.5 border-t border-line pt-2.5 text-[11.5px] leading-relaxed text-muted">
            {right
              ? `Recorded in ${reviewer}'s recall report. Nothing else about this answer is stored.`
              : `A second pass on the same idea is queued for tomorrow, and ${reviewer} can see that it exists. Nothing is reset or taken away.`}
          </p>
        </div>
      )}
    </section>
  )
}

function DayRail({ modules, current }: { modules: Module[]; current: number }) {
  return (
    <div className="mt-8">
      <p className="eyebrow text-center">The sequence</p>
      <ol className="mt-3 flex flex-wrap justify-center gap-1.5">
        {modules.map((m) => {
          const done = m.day < current
          const here = m.day === current
          return (
            <li
              key={m.id}
              title={`Day ${m.day}: ${m.title}`}
              className={`grid size-7 place-items-center rounded-md border font-mono text-[10px] ${
                here
                  ? 'border-[#3538b8] bg-[#3538b8] text-white'
                  : done
                    ? 'border-line bg-panel text-muted'
                    : m.adaptive
                      ? 'border-day/30 bg-day-soft text-day'
                      : 'border-line bg-panel-2 text-faint'
              }`}
            >
              {m.day}
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-center text-[11px] text-faint">
        One idea a day. Miss a day and tomorrow still makes sense — nothing builds on something you did not read.
      </p>
    </div>
  )
}
