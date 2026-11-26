import { Check } from 'lucide-react'

import { CHANNEL_LABEL, channelSpec } from '../lib/channels'
import type { Channel } from '../lib/channels'
import type { Module } from '../lib/imprint'
import { cx } from '../lib/cx'

/**
 * One lesson as the learner receives it. Used on the landing page and in the
 * curriculum review, so the demo and the marketing never drift apart.
 */
export function LessonMessage({ module: m, channel, totalDays, className }: { module: Module; channel: Channel; totalDays: number; className?: string }) {
  const spec = channelSpec(channel)
  return (
    <div className={cx('overflow-hidden rounded-[20px] border border-line bg-panel shadow-card', className)}>
      <div className="flex items-center gap-3 border-b border-line bg-panel-2 px-4 py-3">
        <span className="grid size-8 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: spec.theme.accent }}>
          {spec.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium">{CHANNEL_LABEL[channel]} · Imprint</p>
          <p className="text-[11.5px] text-faint">
            Day {m.day} of {totalDays} · 08:00
          </p>
        </div>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-faint">2 min</span>
      </div>

      <div className="px-4 py-5" style={{ background: spec.theme.surface }}>
        <div className="rounded-[14px] rounded-tl-[4px] bg-white p-4 shadow-sm">
          <p className="font-display text-[19px] leading-snug tracking-[-0.015em]">{m.title}</p>
          <p className="mt-3 text-[13.5px] leading-relaxed text-soft">{m.hook}</p>
          <p className="mt-3 border-l-2 border-[#3538b8] pl-3 text-[13.5px] font-medium leading-relaxed">{m.idea}</p>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{m.story}</p>
          <p className="mt-3 text-[13px] italic leading-relaxed text-muted">{m.comparison}</p>
          <p className="mt-3 text-[12.5px] text-faint">{m.thread}</p>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            <span>Read</span>
            <span>08:00 {spec.supports.readReceipts ? '✓✓' : 'sent'}</span>
          </div>
        </div>

        <div className="mt-3 rounded-[14px] rounded-tl-[4px] bg-white p-4 shadow-sm">
          <p className="eyebrow">Recall · answer key</p>
          <p className="mt-2 text-[13.5px] font-medium leading-snug">{m.recall.question}</p>
          <ul className="mt-3 grid gap-1.5">
            {m.recall.options.map((o, i) => (
              <li key={o}>
                <span className={cx('flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[12.5px] leading-snug', i === m.recall.answer ? 'border-[#3538b8]/30 bg-leaf-soft text-soft' : 'border-line bg-panel-2 text-muted')}>
                  <span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full border border-line-strong">
                    {i === m.recall.answer && <Check className="size-2.5 text-leaf-text" strokeWidth={3} />}
                  </span>
                  {o}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
