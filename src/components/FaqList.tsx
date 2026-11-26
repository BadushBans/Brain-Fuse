import { Plus } from 'lucide-react'

import { FAQ } from '../content'

export function FaqList() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {FAQ.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15.5px] font-medium marker:hidden">
            {item.q}
            <Plus aria-hidden className="size-4 shrink-0 text-faint transition-transform duration-200 group-open:rotate-45" />
          </summary>
          <p className="max-w-2xl pb-5 text-[14px] leading-relaxed text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
