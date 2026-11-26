import { ArrowRight, Check, Minus } from 'lucide-react'

import { ButtonLink } from '../components/Button'
import { Container } from '../components/Container'
import { Eyebrow } from '../components/Badge'
import { FaqList } from '../components/FaqList'
import { PlanGrid, PlanNote } from '../components/Plans'
import { CTA } from '../content'

const ROWS: { label: string; values: [string | boolean, string | boolean, string | boolean] }[] = [
  { label: 'Seats', values: ['Up to 15', 'Up to 150', '150+'] },
  { label: 'Campaign length', values: ['7 or 14 days', '7 to 56 days', '7 to 56 days'] },
  { label: 'Manager review and approvals', values: [true, true, true] },
  { label: 'Adaptive reteach modules', values: [false, true, true] },
  { label: 'Day 7 checkpoint', values: [true, true, true] },
  { label: 'Day 30 retention check', values: [false, true, true] },
  { label: 'Audit trail and CSV export', values: [false, true, true] },
  { label: 'Second reviewer account', values: [false, true, true] },
  { label: 'SSO and roster sync', values: [false, false, true] },
  { label: 'Compliance evidence pack', values: [false, false, true] },
]

export function Pricing() {
  return (
    <>
      <section className="relative overflow-hidden pb-14 pt-20 md:pt-28">
        <div aria-hidden className="absolute -top-32 left-1/2 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(53_56_184/0.09),transparent)]" />
        <Container>
          <Eyebrow>Pricing</Eyebrow>
          <h1 className="mt-4 max-w-[18ch] text-[clamp(40px,5.6vw,72px)] leading-[0.95] tracking-[-0.035em]">Per seat, per month. No implementation fee.</h1>
          <p className="mt-5 max-w-2xl text-[16.5px] leading-relaxed text-muted">
            Start with a free 14-day pilot on one subject. If the recall numbers hold, expand the seats — not the contract. Annual invoicing is available from the Company plan.
          </p>
        </Container>
      </section>

      <Container className="pb-16">
        <PlanGrid />
        <div className="mt-6">
          <PlanNote />
        </div>
      </Container>

      <section className="border-y border-line bg-panel/40 py-16">
        <Container>
          <h2 className="text-[clamp(26px,3vw,36px)] tracking-[-0.03em]">What is in each plan</h2>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line-strong">
                  <th className="w-1/3 py-3 pr-4 font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-faint">Feature</th>
                  {['Pilot', 'Team', 'Company'].map((p) => (
                    <th key={p} className="px-4 py-3 text-[13px] font-medium">
                      {p}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ROWS.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" className="py-3 pr-4 text-[13.5px] font-normal text-soft">
                      {r.label}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className="px-4 py-3 text-[13px] text-muted">
                        {typeof v === 'boolean' ? (
                          v ? (
                            <Check className="size-4 text-leaf-text" aria-label="Included" />
                          ) : (
                            <Minus className="size-4 text-faint" aria-label="Not included" />
                          )
                        ) : (
                          v
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <Eyebrow>How a pilot runs</Eyebrow>
            <h2 className="mt-4 text-[clamp(26px,3vw,36px)] leading-[1.02] tracking-[-0.03em]">Fourteen days, then a decision</h2>
            <ol className="mt-7 grid gap-5">
              {[
                { d: 'Day 0', t: 'Baseline check', b: 'Three questions to the team, under a minute. This is the comparison that makes the rest credible.' },
                { d: 'Day 1', t: 'First lesson lands', b: 'Reviewed by you the day before, delivered on WhatsApp or Teams at 08:00 local time.' },
                { d: 'Day 7', t: 'First recall number', b: 'The same three questions, plus a per-person view and who has gone quiet.' },
                { d: 'Day 14', t: 'Readout', b: 'A one-page report: baseline, checkpoint, hours saved, and the cost of forgetting. Yours to forward.' },
              ].map((s) => (
                <li key={s.d} className="flex gap-4">
                  <span className="w-14 shrink-0 font-mono text-[10.5px] uppercase tracking-[0.1em] text-day">{s.d}</span>
                  <div>
                    <p className="text-[14px] font-medium">{s.t}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{s.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-center rounded-[22px] border border-line bg-panel p-7 shadow-card">
            <p className="eyebrow">Talk to a human</p>
            <h3 className="mt-2 font-display text-[26px] leading-tight">{CTA.formTitle}</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{CTA.formLede}</p>
            <ButtonLink href="/#pilot" variant="leaf" size="lg" className="mt-5 w-full" iconRight={<ArrowRight className="size-4" />}>
              Request a pilot
            </ButtonLink>
            <p className="mt-3 text-center text-[11.5px] text-faint">Or open the demo and build one yourself.</p>
          </div>
        </Container>
      </section>

      <section className="border-t border-line py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-4 text-[clamp(26px,3vw,36px)] leading-[1.02] tracking-[-0.03em]">Before you ask procurement</h2>
          </div>
          <FaqList />
        </Container>
      </section>
    </>
  )
}
