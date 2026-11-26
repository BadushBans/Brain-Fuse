import type { ReactNode } from 'react'

import { Badge } from '../../components/Badge'
import type { Tone } from '../../components/Badge'
import { cx } from '../../lib/cx'
import type { Campaign, Module } from '../../lib/imprint'

export function PageHeader({ title, lede, children }: { title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line px-5 pb-6 pt-8 sm:px-8 lg:px-10 lg:pt-10">
      <div className="min-w-0">
        <h1 className="text-[clamp(28px,3vw,38px)] leading-[1.05] tracking-[-0.03em]">{title}</h1>
        {lede && <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-muted">{lede}</p>}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, action, children, className, flush }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; flush?: boolean }) {
  return (
    <section className={cx('min-w-0 rounded-[18px] border border-line bg-panel shadow-card', className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {typeof title === 'string' ? <h2 className="text-[14px] font-medium">{title}</h2> : title}
          {action}
        </header>
      )}
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  )
}

export function Stat({ label, value, sub, tone = 'neutral' }: { label: string; value: ReactNode; sub?: ReactNode; tone?: 'neutral' | 'leaf' | 'day' | 'danger' }) {
  const accent = tone === 'leaf' ? 'text-leaf-text' : tone === 'day' ? 'text-day' : tone === 'danger' ? 'text-danger' : 'text-fg'
  return (
    <div className="rounded-[18px] border border-line bg-panel p-5 shadow-card">
      <p className="eyebrow">{label}</p>
      <p className={cx('mt-2 font-display text-[32px] leading-none tracking-[-0.03em]', accent)}>{value}</p>
      {sub && <p className="mt-2 text-[12px] leading-snug text-faint">{sub}</p>}
    </div>
  )
}

export function Bar({ value, tone = 'leaf', className }: { value: number; tone?: 'leaf' | 'day' | 'muted'; className?: string }) {
  const fill = tone === 'leaf' ? 'bg-leaf' : tone === 'day' ? 'bg-day' : 'bg-[#c9c3b6]'
  return (
    <div className={cx('h-1.5 overflow-hidden rounded-full bg-raised', className)} aria-hidden>
      <div className={cx('h-full rounded-full', fill)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

const CAMPAIGN_TONE: Record<Campaign['status'], { tone: Tone; label: string }> = {
  review: { tone: 'day', label: 'In review' },
  live: { tone: 'leaf', label: 'Live' },
  complete: { tone: 'neutral', label: 'Complete' },
}

export function CampaignPill({ status }: { status: Campaign['status'] }) {
  const t = CAMPAIGN_TONE[status]
  return <Badge tone={t.tone}>{t.label}</Badge>
}

export function ModulePill({ module: m }: { module: Module }) {
  if (m.status === 'sent') return <Badge tone="neutral">Sent</Badge>
  if (m.status === 'approved') return <Badge tone="leaf">Approved</Badge>
  return <Badge tone="day">Draft</Badge>
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-3 rounded-[16px] border border-dashed border-line-strong px-5 py-10 text-center">
      <div>
        <h3 className="text-[15px] font-medium">{title}</h3>
        <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{body}</p>
      </div>
      {action}
    </div>
  )
}
