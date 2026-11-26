import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export type Tone = 'neutral' | 'leaf' | 'amber' | 'danger' | 'day'

const TONES: Record<Tone, string> = {
  neutral: 'bg-raised text-soft border-line-strong',
  leaf: 'bg-leaf-soft text-leaf-text border-[rgb(53_56_184/0.2)]',
  amber: 'bg-amber-soft text-amber border-[rgb(146_96_15/0.22)]',
  day: 'bg-day-soft text-day border-[rgb(180_83_9/0.22)]',
  danger: 'bg-danger-soft text-danger border-[rgb(180_35_24/0.22)]',
}

export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium leading-none', TONES[tone], className)}>
      {icon}
      {children}
    </span>
  )
}

/** Small mono label above a section title. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('eyebrow flex items-center gap-2', className)}>{children}</p>
}
