import { lazy, Suspense, useEffect, useRef } from 'react'
import type { ComponentType, ReactNode } from 'react'

import { ToastProvider } from './components/Toast'
import { BRAND } from './content'
import { scrollToHash, match, useLocation } from './lib/router'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Footer } from './sections/Footer'
import { Nav } from './sections/Nav'

// Inner pages load on demand so the landing page ships alone.
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) => lazy(() => load().then((m) => ({ default: m[name] })))
const Pricing = page(() => import('./pages/Pricing'), 'Pricing')
const AppShell = lazy(() => import('./pages/app/AppShell').then((m) => ({ default: m.AppShell })))
const Dashboard = page(() => import('./pages/app/Dashboard'), 'Dashboard')
const Campaigns = page(() => import('./pages/app/Campaigns'), 'Campaigns')
const CampaignDetail = lazy(() => import('./pages/app/CampaignDetail').then((m) => ({ default: m.CampaignDetail })))
const Team = page(() => import('./pages/app/Team'), 'Team')
const Report = page(() => import('./pages/app/Report'), 'Report')
const Audit = page(() => import('./pages/app/Audit'), 'Audit')
const Atlas = page(() => import('./pages/app/Atlas'), 'Atlas')
const Learner = lazy(() => import('./pages/Learner').then((m) => ({ default: m.Learner })))

/*
  The route table. `layout` picks the frame: the marketing site (nav and
  footer) or the manager app shell. Paths may contain :params, read below.
*/
type Route = { path: string; title: string; layout: 'site' | 'app' | 'learner'; render: (params: Record<string, string>) => ReactNode }

const routes: Route[] = [
  { path: '/', title: '', layout: 'site', render: () => <Home /> },
  { path: '/pricing', title: 'Pricing', layout: 'site', render: () => <Pricing /> },
  { path: '/app', title: 'Overview', layout: 'app', render: () => <Dashboard /> },
  { path: '/app/campaigns', title: 'Campaigns', layout: 'app', render: () => <Campaigns /> },
  { path: '/app/campaigns/:id', title: 'Curriculum', layout: 'app', render: (p) => <CampaignDetail id={p.id} /> },
  { path: '/app/team', title: 'Team', layout: 'app', render: () => <Team /> },
  { path: '/app/report', title: 'Recall report', layout: 'app', render: () => <Report /> },
  { path: '/app/audit', title: 'Audit trail', layout: 'app', render: () => <Audit /> },
  { path: '/app/atlas', title: 'Atlas', layout: 'app', render: () => <Atlas /> },
  { path: '/l/:id/:mid', title: 'Your lesson', layout: 'learner', render: (p) => <Learner campaignId={p.id} moduleId={p.mid} /> },
]

const Blank = () => <div className="min-h-screen" aria-busy="true" />

export function App() {
  const { path, hash } = useLocation()
  const matched = routes.map((route) => ({ route, params: match(route.path, path) })).find((x) => x.params !== null)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const title = matched ? matched.route.title : 'Page not found'

  useEffect(() => {
    document.title = title ? `${title} | ${BRAND.name}` : `${BRAND.name}: ${BRAND.tagline}`
  }, [title])

  // On navigation: jump to the hash target (once the lazy page renders) or the
  // top, and move focus to <main> so screen readers announce the new page.
  useEffect(() => {
    const isFirst = first.current
    first.current = false
    let raf = 0
    let tries = 0
    const run = () => {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      if (hash && !target && tries++ < 120) {
        raf = requestAnimationFrame(run)
        return
      }
      scrollToHash(hash, !isFirst)
      if (!isFirst && !hash) (main.current ?? document.getElementById('main'))?.focus({ preventScroll: true })
    }
    run()
    return () => cancelAnimationFrame(raf)
  }, [path, hash])

  let body: ReactNode
  if (matched?.route.layout === 'app') {
    body = (
      <Suspense fallback={<Blank />}>
        <AppShell>
          <Suspense fallback={<Blank />}>{matched.route.render(matched.params ?? {})}</Suspense>
        </AppShell>
      </Suspense>
    )
  } else if (matched?.route.layout === 'learner') {
    body = <Suspense fallback={<Blank />}>{matched.route.render(matched.params ?? {})}</Suspense>
  } else {
    body = (
      <>
        <Nav overlay={path === '/'} />
        <main id="main" ref={main} tabIndex={-1} className="outline-none">
          <Suspense fallback={<Blank />}>{matched ? matched.route.render({}) : <NotFound />}</Suspense>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <ToastProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2.5 focus:text-[13px] focus:font-medium focus:text-paper"
      >
        Skip to content
      </a>
      {body}
    </ToastProvider>
  )
}
