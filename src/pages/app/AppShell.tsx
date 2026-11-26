import { useState } from 'react'
import type { ReactNode } from 'react'
import { LayoutDashboard, LineChart, Map, Megaphone, Plus, RotateCcw, ScrollText, Users } from 'lucide-react'

import { Button, ButtonLink } from '../../components/Button'
import { Logo } from '../../components/Logo'
import { Modal } from '../../components/Modal'
import { useToast } from '../../components/Toast'
import { cx } from '../../lib/cx'
import { resetWorkspace, useWorkspace } from '../../lib/imprint'
import { writeStore } from '../../lib/storage'
import { Link, navigate, useLocation } from '../../lib/router'

export const APP_NAV = [
  { href: '/app', label: 'Overview', icon: LayoutDashboard },
  { href: '/app/campaigns', label: 'Campaigns', icon: Megaphone },
  { href: '/app/team', label: 'Team', icon: Users },
  { href: '/app/report', label: 'Recall', icon: LineChart },
  { href: '/app/audit', label: 'Audit', icon: ScrollText },
  { href: '/app/atlas', label: 'Atlas', icon: Map },
]

/** Frame for the manager workspace: sidebar on desktop, bottom bar on phones. */
export function AppShell({ children }: { children: ReactNode }) {
  const { path } = useLocation()
  const [w] = useWorkspace()
  const [account, setAccount] = useState(false)
  const toast = useToast()
  const initials = w.owner
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)

  return (
    <div className="min-h-svh bg-bg lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col border-r border-line bg-night px-4 py-5 lg:flex">
        <div className="px-2">
          <Logo withName />
        </div>
        <div className="mx-2 mt-5 rounded-xl border border-line bg-panel/60 px-3 py-2.5">
          <p className="eyebrow text-[9.5px]">Workspace</p>
          <p className="mt-1 truncate text-[13px] font-medium">{w.org}</p>
        </div>

        <ButtonLink href="/app/campaigns?new=1" variant="leaf" size="md" className="mx-1 mt-4" icon={<Plus className="size-4" />}>
          New campaign
        </ButtonLink>

        <nav aria-label="Workspace" className="mt-6 grid gap-0.5">
          {APP_NAV.map((n) => {
            const on = n.href === '/app' ? path === '/app' : path.startsWith(n.href)
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? 'page' : undefined}
                className={cx(
                  'flex h-10 items-center gap-2.5 rounded-lg px-3 text-[13.5px] transition-colors',
                  on ? 'bg-panel text-fg shadow-sm' : 'text-muted hover:bg-panel/60 hover:text-fg',
                )}
              >
                <n.icon aria-hidden className={cx('size-4', on ? 'text-leaf-text' : 'text-faint')} />
                {n.label}
              </Link>
            )
          })}
        </nav>

        <div className="mx-2 mt-6 rounded-xl border border-line bg-panel/60 p-3">
          <p className="eyebrow text-[9.5px]">Demo workspace</p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">Everything is stored in this browser. No account, no server.</p>
        </div>

        <div className="mt-auto grid gap-1">
          <Link href="/" className="flex h-9 items-center rounded-lg px-3 text-[12.5px] text-muted transition-colors hover:bg-panel/60 hover:text-fg">
            Back to the website
          </Link>
          <button type="button" onClick={() => setAccount(true)} className="flex min-h-12 items-center gap-2.5 rounded-xl px-2 text-left transition-colors hover:bg-panel/60">
            <span className="grid size-8 place-items-center rounded-full bg-leaf-soft text-[11px] font-semibold text-leaf-text">{initials}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium">{w.owner}</span>
              <span className="block truncate text-[11px] text-faint">{w.ownerRole}</span>
            </span>
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/95 px-4 backdrop-blur-xl lg:hidden">
        <Logo withName />
        <div className="flex items-center gap-2">
          <ButtonLink href="/app/campaigns?new=1" variant="leaf" size="sm" icon={<Plus className="size-3.5" />}>
            New
          </ButtonLink>
          <button type="button" aria-label="Account" onClick={() => setAccount(true)} className="grid size-9 place-items-center rounded-full bg-leaf-soft text-[11px] font-semibold text-leaf-text">
            {initials}
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="min-w-0 pb-24 outline-none lg:pb-0">
        {children}
      </main>

      <nav aria-label="Workspace" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-panel/95 px-0.5 pb-[max(6px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl lg:hidden">
        {APP_NAV.map((n) => {
          const on = n.href === '/app' ? path === '/app' : path.startsWith(n.href)
          return (
            <Link key={n.href} href={n.href} aria-current={on ? 'page' : undefined} className={cx('flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-[9.5px]', on ? 'text-leaf-text' : 'text-faint')}>
              <n.icon aria-hidden className="size-[18px]" />
              {n.label}
            </Link>
          )
        })}
      </nav>

      <Modal open={account} onClose={() => setAccount(false)} title="Demo workspace" description="Nothing here leaves this browser.">
        <div className="grid gap-3">
          <div className="rounded-xl border border-line bg-panel-2 p-4 text-[13px] leading-relaxed text-muted">
            <p>
              <span className="font-medium text-fg">{w.owner}</span> · {w.ownerRole}
              <br />
              {w.org} · {w.members.length} people · {w.campaigns.length} campaigns
            </p>
            <p className="mt-2">Resetting restores the seeded Northwind Ops workspace and removes any campaigns you created.</p>
          </div>
          <Button
            variant="danger"
            size="lg"
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              writeStore('workspace-v1', resetWorkspace())
              setAccount(false)
              navigate('/app')
              toast('Demo workspace reset')
            }}
          >
            Reset demo data
          </Button>
        </div>
      </Modal>
    </div>
  )
}
