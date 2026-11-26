import { ArrowRight, ArrowUpRight, Check, CircleAlert, Clock3, FileCheck2, Quote, ShieldCheck, Sparkles, Users } from 'lucide-react'

import { ButtonLink } from '../components/Button'
import { Container } from '../components/Container'
import { Eyebrow } from '../components/Badge'
import { FaqList } from '../components/FaqList'
import { LessonMessage } from '../components/LessonMessage'
import { PilotForm } from '../components/PilotForm'
import { PlanGrid, PlanNote } from '../components/Plans'
import { ADAPT, ARC, CTA, EVIDENCE, HERO, PROBLEM, REVIEW, STEPS } from '../content'
import { sampleLesson } from '../lib/imprint'

const CHANNELS = ['Logistics', 'Healthcare', 'Retail', 'Field service', 'Contact centres', 'Manufacturing']

export function Home() {
  const lesson = sampleLesson()

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate overflow-hidden pb-14 pt-[116px] md:pt-[148px]">
        <div aria-hidden className="paper-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(53_56_184/0.10),transparent)]" />
        <Container className="grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <Eyebrow>
              <span className="size-1.5 rounded-full bg-day" aria-hidden />
              {HERO.eyebrow}
            </Eyebrow>
            <h1 className="mt-5 max-w-[13ch] text-[clamp(44px,6.1vw,82px)] leading-[0.94] tracking-[-0.035em]">{HERO.title}</h1>
            <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-muted">{HERO.lede}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/app" variant="leaf" size="lg" iconRight={<ArrowRight className="size-4" />}>
                {HERO.primary}
              </ButtonLink>
              <ButtonLink href="#method" variant="glass" size="lg">
                {HERO.secondary}
              </ButtonLink>
            </div>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-faint">{HERO.note}</p>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              {HERO.stats.map((s) => (
                <div key={s.label}>
                  <dt className="font-display text-[26px] leading-none tracking-[-0.03em]">{s.value}</dt>
                  <dd className="mt-1.5 text-[12px] leading-snug text-faint">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[420px] lg:mr-0">
            <div className="absolute -left-4 top-8 z-10 hidden w-[190px] rounded-[14px] border border-line bg-panel p-3 shadow-float sm:block">
              <p className="eyebrow flex items-center gap-1.5">
                <Sparkles className="size-3 text-day" aria-hidden /> Day 30 recall
              </p>
              <p className="mt-1.5 font-display text-[30px] leading-none">61%</p>
              <p className="mt-1 text-[11px] leading-snug text-muted">up from a 29% baseline on the same three questions</p>
            </div>
            <div className="absolute -right-2 bottom-10 z-10 hidden items-center gap-2 rounded-full border border-line bg-panel px-3 py-2 shadow-float sm:flex">
              <ShieldCheck className="size-4 text-leaf-text" aria-hidden />
              <span className="text-[11.5px] font-medium">Reviewed before sending</span>
            </div>
            <LessonMessage module={lesson} channel="whatsapp" totalDays={9} className="relative" />
          </div>
        </Container>
      </section>

      {/* --------------------------------------------------------- channels */}
      <div className="border-y border-line bg-panel/50">
        <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-faint">Built for teams that do not sit at desks</p>
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-2">
            {CHANNELS.map((c) => (
              <li key={c} className="text-[13px] text-muted">
                {c}
              </li>
            ))}
          </ul>
        </Container>
      </div>

      {/* ---------------------------------------------------------- problem */}
      <section className="py-20 md:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <Eyebrow>{PROBLEM.eyebrow}</Eyebrow>
              <h2 className="mt-4 max-w-[16ch] text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">{PROBLEM.title}</h2>
            </div>
            <p className="max-w-xl text-[16px] leading-relaxed text-muted lg:justify-self-end">{PROBLEM.lede}</p>
          </div>
          <dl className="mt-12 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEM.items.map((item) => (
              <div key={item.label} className="bg-panel p-6">
                <dt className="font-display text-[clamp(34px,4vw,48px)] leading-none tracking-[-0.04em]">{item.figure}</dt>
                <dd className="mt-3 text-[13.5px] leading-relaxed text-soft">{item.label}</dd>
                <dd className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">{item.source}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ------------------------------------------------------------- how */}
      <section id="how" className="scroll-mt-24 border-t border-line bg-panel/40 py-20 md:py-28">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>{STEPS.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">{STEPS.title}</h2>
          </div>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line lg:grid-cols-3">
            {STEPS.items.map((s) => (
              <li key={s.n} className="flex flex-col bg-panel p-7">
                <span className="font-mono text-[11px] tracking-[0.14em] text-day">{s.n}</span>
                <h3 className="mt-5 font-display text-[24px] leading-tight">{s.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-relaxed text-muted">{s.body}</p>
                <p className="mt-6 rounded-lg border border-line bg-panel-2 px-3 py-2 font-mono text-[11px] leading-relaxed text-soft">{s.detail}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ---------------------------------------------------------- method */}
      <section id="method" className="scroll-mt-24 py-20 md:py-28">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <Eyebrow>{ARC.eyebrow}</Eyebrow>
              <h2 className="mt-4 text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">{ARC.title}</h2>
              <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-muted">{ARC.lede}</p>
              <div className="mt-8 max-w-sm rounded-[16px] border border-line bg-panel-2 p-5">
                <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-faint">
                  <Clock3 className="size-3.5 text-day" aria-hidden /> Every lesson, every day
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-soft">
                  A 40-second read, a 60-second story, one question. Designed to be finished on a phone in a lift, not scheduled into a calendar.
                </p>
              </div>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2">
              {ARC.beats.map((b) => (
                <li key={b.n} className="bg-panel p-6">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[10.5px] tracking-[0.12em] text-day">{b.n}</span>
                    <h3 className="font-display text-[20px]">{b.name}</h3>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{b.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------- evidence */}
      <section id="evidence" className="scroll-mt-24 border-y border-line bg-panel/40 py-20 md:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <Eyebrow>{EVIDENCE.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-[15ch] text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">{EVIDENCE.title}</h2>
            <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-muted">{EVIDENCE.lede}</p>
            <dl className="mt-8 grid gap-5 sm:grid-cols-2">
              {EVIDENCE.bullets.map((b) => (
                <div key={b.title}>
                  <dt className="flex items-center gap-2 text-[14px] font-medium">
                    <FileCheck2 className="size-4 text-leaf-text" aria-hidden />
                    {b.title}
                  </dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-muted">{b.body}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-[22px] border border-line bg-panel p-6 shadow-card sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
              <div>
                <p className="eyebrow">Recall report</p>
                <p className="mt-1 font-display text-[19px]">Safety moments: hand injuries</p>
              </div>
              <span className="rounded-full border border-line bg-panel-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-faint">n = 34 · exported</span>
            </div>
            <div className="mt-6 grid gap-5">
              <Bar label="Baseline · day 0" value={29} tone="muted" />
              <Bar label="Checkpoint · day 7" value={68} tone="leaf" />
              <Bar label="Retention · day 30" value={61} tone="day" />
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5">
              <div>
                <p className="font-display text-[27px] leading-none">+39 pts</p>
                <p className="mt-1 text-[11.5px] text-faint">lift at day 7 vs. baseline</p>
              </div>
              <div>
                <p className="font-display text-[27px] leading-none">€14,820</p>
                <p className="mt-1 text-[11.5px] text-faint">estimated cost of forgetting, per year</p>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-faint">Sample data from the demo workspace. Your report uses your team’s numbers.</p>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- review */}
      <section className="py-20 md:py-28">
        <Container className="grid gap-10 rounded-[26px] bg-[#16171b] p-8 text-[#f3efe4] sm:p-12 lg:grid-cols-[1fr_0.95fr] lg:items-center">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#b9b3a4]">{REVIEW.eyebrow}</p>
            <h2 className="mt-4 max-w-[14ch] text-[clamp(30px,3.6vw,46px)] leading-[0.98] tracking-[-0.03em]">{REVIEW.title}</h2>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[#c9c3b6]">{REVIEW.lede}</p>
            <ul className="mt-7 grid gap-3">
              {REVIEW.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-[#d8d2c4]">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#a8a2ff]" strokeWidth={2.5} aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[18px] bg-[#fffdf8] p-5 text-[#16171b] shadow-float">
            <div className="flex items-center justify-between border-b border-[rgb(22_23_27/0.12)] pb-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#868a91]">Curriculum review</p>
              <span className="rounded-full bg-[rgb(53_56_184/0.08)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#3033a8]">21 modules</span>
            </div>
            {[
              { day: 'Day 4', title: 'Ask before you assert', state: 'Approved' },
              { day: 'Day 5', title: 'Repair is a separate conversation', state: 'Approved' },
              { day: 'Day 6', title: 'Close with a commitment', state: 'In review' },
            ].map((row) => (
              <div key={row.day} className="flex items-center gap-3 border-b border-[rgb(22_23_27/0.08)] py-3 last:border-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b45309]">{row.day}</span>
                <span className="min-w-0 flex-1 truncate text-[13px]">{row.title}</span>
                <span className={row.state === 'Approved' ? 'rounded-full bg-[rgb(53_56_184/0.08)] px-2 py-1 text-[10.5px] text-[#3033a8]' : 'rounded-full bg-[rgb(180_83_9/0.1)] px-2 py-1 text-[10.5px] text-[#b45309]'}>{row.state}</span>
              </div>
            ))}
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#f6f4ee] p-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#3033a8]" aria-hidden />
              <p className="text-[11.5px] leading-relaxed text-[#5b5f68]">
                Signed off by <span className="font-medium text-[#16171b]">Maya Andersen</span>, Head of Operations · 11 Mar 09:41. Every approval is recorded in the audit trail.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ----------------------------------------------------------- adapt */}
      <section className="border-t border-line py-20 md:py-28">
        <Container>
          <div className="max-w-2xl">
            <Eyebrow>{ADAPT.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">{ADAPT.title}</h2>
            <p className="mt-5 text-[15.5px] leading-relaxed text-muted">{ADAPT.lede}</p>
          </div>
          <div className="mt-11 grid gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-[20px] border border-line bg-panel p-6">
              <p className="eyebrow">The question, day 5</p>
              <p className="mt-3 text-[14.5px] font-medium leading-snug">{ADAPT.sample.question}</p>
              <div className="mt-4 grid gap-2">
                <p className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2 text-[13px] text-danger">
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  {ADAPT.sample.wrong}
                </p>
                <p className="flex items-start gap-2 rounded-lg border border-line bg-panel-2 px-3 py-2 text-[13px] text-muted">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-leaf-text" aria-hidden />
                  {ADAPT.sample.right}
                </p>
              </div>
            </div>
            <div className="grid place-items-center">
              <span className="grid size-11 place-items-center rounded-full border border-line bg-panel text-faint">
                <ArrowRight className="size-4 rotate-90 lg:rotate-0" aria-hidden />
              </span>
            </div>
            <div className="rounded-[20px] border border-leaf/25 bg-leaf-soft p-6">
              <p className="eyebrow text-leaf-text">What Imprint does next</p>
              <p className="mt-3 text-[14.5px] font-medium leading-snug">{ADAPT.sample.outcome}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                The reteach keeps the same idea and changes the example. It is approved like any other module, and the manager can see exactly why it exists.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-[11.5px] text-soft">
                <Users className="size-3.5 text-leaf-text" aria-hidden />
                The sequence slows down instead of moving on
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* --------------------------------------------------------- pricing */}
      <section className="border-t border-line bg-panel/40 py-20 md:py-28">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow className="justify-center">Pricing</Eyebrow>
            <h2 className="mt-4 text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.03em]">Cheaper than the meeting it replaces</h2>
            <p className="mt-5 text-[15.5px] leading-relaxed text-muted">Per seat, no implementation fee, no annual lock-in for a pilot. Start with ten people and one subject.</p>
          </div>
          <div className="mt-11">
            <PlanGrid />
          </div>
          <div className="mt-6">
            <PlanNote />
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------------- faq */}
      <section className="py-20 md:py-28">
        <Container className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-4 text-[clamp(30px,3.6vw,44px)] leading-[1.0] tracking-[-0.03em]">The ones buyers actually ask</h2>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted">
              Something else? Write to <a className="underline decoration-line-strong underline-offset-4 hover:text-fg" href="mailto:hello@imprint.app">hello@imprint.app</a>.
            </p>
          </div>
          <FaqList />
        </Container>
      </section>

      {/* ----------------------------------------------------------- pilot */}
      <section id="pilot" className="scroll-mt-24 border-t border-line bg-panel/50 py-20 md:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-start">
          <div>
            <Eyebrow>{CTA.eyebrow}</Eyebrow>
            <h2 className="mt-4 max-w-[14ch] text-[clamp(32px,4.2vw,56px)] leading-[0.96] tracking-[-0.035em]">{CTA.title}</h2>
            <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-muted">{CTA.lede}</p>
            <ul className="mt-7 grid gap-3">
              {['A reviewed curriculum, not a prompt', 'A day-7 recall number you can forward', 'A day-30 retention check before you renew', 'An audit trail your compliance team can read'].map((l) => (
                <li key={l} className="flex items-start gap-2.5 text-[13.5px] text-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-leaf-text" strokeWidth={2.5} aria-hidden />
                  {l}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/app" variant="paper" size="md" iconRight={<ArrowUpRight className="size-3.5" />}>
                {CTA.primary}
              </ButtonLink>
              <a href="mailto:hello@imprint.app" className="btn btn-ghost btn-md">
                <Quote className="size-4" aria-hidden />
                {CTA.secondary}
              </a>
            </div>
            <p className="mt-8 font-mono text-[10.5px] uppercase tracking-[0.14em] text-faint">WhatsApp · Microsoft Teams · no learner accounts</p>
          </div>
          <div>
            <h3 className="font-display text-[26px] leading-tight">{CTA.formTitle}</h3>
            <p className="mt-2 text-[14px] text-muted">{CTA.formLede}</p>
            <div className="mt-6">
              <PilotForm />
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

function Bar({ label, value, tone }: { label: string; value: number; tone: 'muted' | 'leaf' | 'day' }) {
  const fill = tone === 'leaf' ? 'bg-leaf' : tone === 'day' ? 'bg-day' : 'bg-[#c9c3b6]'
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] text-muted">{label}</span>
        <span className="font-display text-[15px]">{value}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised">
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
