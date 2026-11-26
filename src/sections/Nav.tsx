import { useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

import { ButtonLink, IconButton } from '../components/Button'
import { Logo } from '../components/Logo'
import { NAV } from '../content'
import { cx } from '../lib/cx'
import { Link, isCurrent, useLocation } from '../lib/router'
import { useFocusTrap } from '../lib/useFocusTrap'

/** Top bar. Transparent over the hero; solid and bordered everywhere else. */
export function Nav({ overlay = false }: { overlay?: boolean }) {
  const { path } = useLocation()
  const [open, setOpen] = useState(false)
  const drawer = useRef<HTMLDivElement>(null)
  useFocusTrap(drawer, open, () => setOpen(false))

  return (
    <header
      className={cx(
        'z-40 w-full',
        overlay ? 'absolute inset-x-0 top-0' : 'sticky top-0 border-b border-line bg-bg/90 backdrop-blur-xl',
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center gap-8 px-5 sm:px-8">
        <Logo withName />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-8 text-[14px] md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link py-2" aria-current={!n.href.includes('#') && isCurrent(n.href, path) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2.5 md:flex">
          <Link href="/app" className="inline-flex items-center gap-1 text-[14px] text-muted transition-colors hover:text-fg">
            Manager sign in
          </Link>
          <ButtonLink href="/app" variant="paper" size="sm" className="ml-2 h-10 px-4" iconRight={<ArrowUpRight className="size-3.5" />}>
            Open the demo
          </ButtonLink>
        </div>
        <IconButton label="Open menu" variant="glass" className="ml-auto md:hidden" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu">
          <Menu className="size-5" />
        </IconButton>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div aria-hidden className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div ref={drawer} id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 right-0 flex w-[min(340px,88vw)] animate-pop flex-col gap-1 border-l border-line bg-panel p-5 shadow-float">
            <div className="mb-4 flex items-center justify-between">
              <Logo withName />
              <IconButton label="Close menu" onClick={() => setOpen(false)}>
                <X className="size-5" />
              </IconButton>
            </div>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-xl px-4 text-[17px] text-soft hover:bg-raised hover:text-fg">
                {n.label}
              </Link>
            ))}
            <div className="mt-auto grid gap-2">
              <ButtonLink href="/app" variant="paper" size="lg" onClick={() => setOpen(false)}>
                Open the demo
              </ButtonLink>
              <ButtonLink href="/pricing" variant="glass" size="lg" onClick={() => setOpen(false)}>
                See pricing
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
