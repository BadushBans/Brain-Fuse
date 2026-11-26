import { cx } from '../lib/cx'
import { Link } from '../lib/router'
import { BRAND } from '../content'

/** Imprint's mark: a stamped square with a smaller square pressed into it. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cx('size-6', className)}>
      <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="4.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8" y="8" width="8" height="8" rx="1.6" fill="currentColor" opacity="0.9" />
    </svg>
  )
}

export function Logo({ className, withName = false, href = '/' }: { className?: string; withName?: boolean; href?: string }) {
  return (
    <Link href={href} className={cx('inline-flex min-h-10 min-w-10 items-center gap-2.5 text-fg', className)} aria-label={`${BRAND.name} home`}>
      <Mark className="size-6 text-leaf" />
      {withName && <span className="font-display text-[21px] tracking-[-0.03em]">{BRAND.name}</span>}
    </Link>
  )
}
