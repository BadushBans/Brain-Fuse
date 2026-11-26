import { Check } from 'lucide-react'

import { PLANS } from '../content'
import { cx } from '../lib/cx'
import { Link } from '../lib/router'
import { ButtonLink } from './Button'

export function PlanGrid() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {PLANS.map((plan) => (
        <div
          key={plan.id}
          className={cx(
            'relative flex flex-col rounded-[22px] border p-6',
            plan.featured ? 'border-leaf/40 bg-panel shadow-float ring-1 ring-[rgb(53_56_184/0.18)]' : 'border-line bg-panel/70',
          )}
        >
          {plan.featured && (
            <span className="absolute -top-3 left-6 rounded-full bg-leaf px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white">Most chosen</span>
          )}
          <h3 className="font-display text-[24px]">{plan.name}</h3>
          <p className="mt-1 min-h-[44px] text-[13.5px] leading-relaxed text-muted">{plan.blurb}</p>
          <div className="mt-4 flex items-baseline gap-1.5 border-t border-line pt-4">
            <span className="font-display text-[38px] leading-none tracking-[-0.03em]">{plan.price === 0 ? 'Free' : `€${plan.price}`}</span>
            <span className="text-[12.5px] text-faint">{plan.price === 0 ? '· 14 days' : `/ ${plan.per}`}</span>
          </div>
          <ul className="mt-5 grid flex-1 gap-2.5">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-[13.5px] leading-snug text-soft">
                <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-leaf-text" strokeWidth={2.5} />
                {f}
              </li>
            ))}
          </ul>
          <ButtonLink href={plan.id === 'pilot' ? '/app' : '/#pilot'} variant={plan.featured ? 'leaf' : 'glass'} size="md" className="mt-6 w-full">
            {plan.cta}
          </ButtonLink>
        </div>
      ))}
    </div>
  )
}

export function PlanNote() {
  return (
    <p className="text-center text-[12.5px] text-faint">
      All prices per seat, billed monthly. Cancel any time — the curriculum is yours.{' '}
      <Link href="/pricing" className="text-soft underline decoration-line-strong underline-offset-4 hover:text-fg">
        Compare plans
      </Link>
    </p>
  )
}
