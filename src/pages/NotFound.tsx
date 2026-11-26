import { ButtonLink } from '../components/Button'
import { Container } from '../components/Container'

export function NotFound() {
  return (
    <Container className="grid min-h-[70vh] place-items-center py-20 text-center">
      <div className="grid justify-items-center">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-faint">404</p>
        <h1 className="mt-3 max-w-[18ch] text-[clamp(38px,5vw,62px)] leading-[0.98] tracking-[-0.035em]">This lesson was never written</h1>
        <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-muted">The link may be old, or the page moved. The curriculum is still where you left it.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="paper" size="lg">
            Back to the site
          </ButtonLink>
          <ButtonLink href="/app" variant="glass" size="lg">
            Open the demo
          </ButtonLink>
        </div>
      </div>
    </Container>
  )
}
