# Imprint — durable project memory

This file is the single source of truth for resuming work after a session ends, a chat is
archived, or the account's daily cap resets. **Read this file first, before anything else.**

Last updated: 2026-11-26 (session 2)

---

## 1. How to resume (method, repeat every session)

1. Open the project workspace and run `cloud_sandbox_create` (waits for the filesystem).
2. Read `MEMORY.md` (this file) end to end, then `README.md`.
3. Restore tooling — **nothing below survives an archive**:
   ```bash
   # bun is not preinstalled and does not persist; the curl installer is the one that works
   curl -fsSL https://bun.sh/install | bash
   export PATH="$HOME/.bun/bin:$PATH"
   bun install --frozen-lockfile
   ```
4. Start the dev server (see §5).
5. Read §4 (backlog) and pick up the first unchecked item. Append a dated line to §7
   (session log) **before you stop**, so the next session knows where you got to.

Rules that keep memory safe:
- **Never leave work only in the working tree.** At the end of every meaningful batch run:
  `git add -A && git commit` on the freebuff branch. Git history is the backup that survives.
- Update this file in the *same* commit as the code change it describes.
- Keep demo state in `localStorage` key `cramly:workspace-v1`; the "Reset demo" action in the
  app restores the seed. It is disposable by design.

---

## 2. What the product is

**Imprint** — microlearning your team actually remembers. A manager names a subject
("Coaching difficult conversations"), Imprint drafts a short narrated micro-lesson per day
(hook → one idea → story or comparison → recall question), the manager reviews and signs off,
and the sequence delivers on WhatsApp or Teams for 7 days to 2 months. Recall answers feed a
retention report with a baseline / day-7 / day-30 curve and an ROI figure.

Buyer: a manager, team lead, teacher or ops lead with a team of 5–500. The person who feels the
pain is the one who has to explain the same thing for the fourth time.

Positioning: not a course library, not an LMS. A **retention instrument** — it measures whether
the team still knows the thing 30 days later, and intervenes when they don't.

## 3. Architecture (current)

- React 19 + Vite 8 + TypeScript, Tailwind v4 via `src/styles.css` (`@theme` tokens), Hono worker
  behind Cloudflare's Vite plugin. No database, no auth, no model key — the demo is deterministic.
- `src/lib/imprint.ts` is the whole domain: types, seeded workspace, lesson generator, adaptive
  reteach, review/approval, audit log, metrics, ROI, CSV. **This is the file to port to D1.**
- `src/pages/Home.tsx` marketing, `src/pages/app/*` the manager console.
- `src/content.ts` all marketing copy; `src/worker/index.ts` `GET /api/health`, `POST /api/pilot`.

### Routes
`/` · `/pricing` · `/app` · `/app/campaigns` · `/app/campaigns/:id` · `/app/team` · `/app/report` · `/app/audit`

---

## 4. Backlog (product owner's plan)

See `docs/PRODUCT-PLAN.md` for the full brief and acceptance criteria. Order is deliberate.

- [x] P0 · Foundation: brand tokens, B2B landing page, manager console, retention report, ROI,
      adaptive second-pass, append-only audit log, per-module approval + sign-off gate.
- [x] P1 · Trust surface: mobile tables, hero overlap, print styles, skip link, stable campaign ids.
- [x] P2 · Measure honestly: observed / modelled / seeded provenance stated on the report.
- [x] P3 · Learner loop: `/l/:campaignId/:moduleId` — narration, recall answer, second pass,
      answer written to the workspace (replies, recall, audit).
- [ ] P4 · Channel truth: WhatsApp/Teams adapters. No real send yet (see §6) — this is Phase 1 in
      `docs/PRODUCT-PLAN.md`, along with learner tokens and a reply webhook.
- [ ] P5 · Persistence path: D1 schema + `@freebuff/auth` (Phase 2), roles owner/reviewer/auditor,
      server-side enforcement of approval and sign-off.
- [ ] P6 · Backlog polish: audit pagination (436 events render at once), disabled-button contrast.

---

## 5. Run it

```bash
export PATH="$HOME/.bun/bin:$PATH"
./scripts/dev-preview.sh 3000      # writes /tmp/imprint-dev.pid, log /tmp/imprint-dev.log
```
The script allows both preview hostnames (`*.agent37.app` and `*.freebuff.site`); the preview
proxy presents the `freebuff.site` Host header, so allow it explicitly. **Never** stop the
server with `pkill -f vite` — the pattern matches your own shell and kills the session. Use the
recorded PID.
Checks: `bun run typecheck`, `bun run build`. Preview: `cloud_show_dev_server 3000`.
The Vite config default port is 5333; the preview overrides to 3000.

## 6. Known limits (say these out loud, never paper over them)

- No real WhatsApp/Teams send. Meta Cloud API needs an approved business + templates; Teams needs
  an Azure bot registration. The app models channel state; it does not deliver.
- No model provider key, so lesson copy is generated deterministically from templates. The
  "AI" is a content model, not a call.
- State is per-browser `localStorage`. Nothing syncs between machines and nothing is shared
  between teammates. `P5` in §4 is the fix.
- Retention numbers for the seeded workspace are historical demo data; anything the reviewer
  hasn't observed is labelled as modelled (see `P2`).

## 7. Session log (append, newest last)

- **2026-11-26 · S1** — Rebuilt the starter as Imprint: brand tokens, all marketing copy, B2B
  landing, manager console (dashboard, campaigns, campaign detail, team, report, audit), worker
  routes, deleted the old student surface. Typecheck + build green.
- **2026-11-26 · S2** — Added `MEMORY.md` and `docs/PRODUCT-PLAN.md`, committed the S1 tree.
  Ran the three-persona browser audit (3 passes, 1440 + 390 px, every route). Fixed: mobile
  overflow on Team/Report/Audit (missing `min-w-0`), hero stat card covering the lesson,
  **unstable seeded campaign ids** (deep links 404'd), and the sign-off gate that the UI only
  pretended to enforce. Added the learner surface `/l/:campaignId/:moduleId` (narration, recall
  capture, second pass, writes recall + audit), report provenance, print styles, skip link.
  Verified in a real browser: gate holds through 14 approvals until sign-off, send moves the
  campaign to `live`, a wrong answer inserts a second pass and grows the audit log.
  `typecheck` and `build` both exit 0. Killian Vos is now product owner; agent roster and the
  four-phase launch plan are in `docs/PRODUCT-PLAN.md`.

## 8. Personas (fixed cast — use the same names next time)

- **Aurelian Kade** — founder/CEO. Wedge → loop → compounding asset. Verdict: fundable, not yet
  defensible. Wants the loop closed and every number auditable.
- **Tobias Rehn** — ops manager, 60 staff, three years of abandoned learning tools. Judges in the
  first 90 seconds and asks "does it survive week two?". Wants to open the real message on his
  phone and watch the report move.
- **Killian Vos** — 21 years senior designer/engineer at Apple, now PM on Vision Pro. Product
  owner with all approvals. "The learner page is the product; the console is the packaging."
  All three are rated 9/10 on observation, vision and deduction.

Next session: start from §4 P4 (channel truth) unless the user asks for something else, and
re-read `docs/PRODUCT-PLAN.md` §4 for the acceptance criteria.
