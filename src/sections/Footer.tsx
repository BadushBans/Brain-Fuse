import { Container } from '../components/Container'
import { Logo } from '../components/Logo'
import { BRAND, FOOTER } from '../content'
import { Link } from '../lib/router'

export function Footer() {
  return (
    <footer className="border-t border-line pb-10 pt-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Logo withName />
            <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-muted">{FOOTER.blurb}</p>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">WhatsApp · Microsoft Teams</p>
          </div>
          {FOOTER.columns.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="eyebrow">{c.title}</h2>
              <ul className="mt-3 grid">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="inline-flex min-h-9 items-center text-[14.5px] text-soft transition-colors hover:text-leaf-text">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[13px] text-faint">
          <p>{FOOTER.legal}</p>
          <p>
            Questions: <a href={`mailto:${BRAND.email}`} className="text-soft underline decoration-line-strong underline-offset-4 hover:text-fg">{BRAND.email}</a>
          </p>
        </div>
      </Container>
    </footer>
  )
}
