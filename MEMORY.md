# Imprint — durable memory

Read this file first. It is the shortest path back to a working session: current state,
where the detail lives, and what to do next. Detail belongs in `docs/`, not here.

Last updated: 2026-11-26 · session 4

---

## 1. Resume ritual (five steps, every session)

1. `cloud_sandbox_create` — nothing exists until the filesystem is ready.
2. Read this file, then `docs/AGENT-WORKFLOW.md` §2 (current sprint and owners).
3. Restore tooling — **nothing installed survives an archive**:
   ```bash
   curl -fsSL https://bun.sh/install | bash      # bun is not preinstalled
   export PATH="$HOME/.bun/bin:$PATH"
   bun install --frozen-lockfile
   ```
4. Briefing: `bun run context` — prints state, unchecked backlog, last commits, server status.
5. Run/verify: see §5. Before stopping, append **one line** to §7 and commit (§8).

## 2. Memory rules (keep it cheap and exact)

- **One line per session** in the log. Detail goes to the doc that owns it.
- Update this file in the **same commit** as the code it describes.
- Commit at the end of every meaningful batch: `git add -A && git commit`. Git is the backup.
- Never claim a check passed unless it ran in this session and its exit status was 0.
- **Route before acting:** `bun run route "task"` names the route, the read budget and the stop
  rule. `AGENTS.md` is the protocol; the board is `docs/AGENT-WORKFLOW.md` §7.
- Numbers on screen must be traceable to an event or labelled modelled. The Observer
  (`/app/atlas`) enforces this; run it before declaring anything done.

## 3. Product in one paragraph

**Imprint** — microlearning a team actually remembers. A manager names a subject; the Imprint
Recipe drafts a daily two-minute lesson (hook → one idea → story → comparison → recall
question → tomorrow's thread); the manager edits and signs off; the sequence delivers on
whatever channel the team already uses for 7–56 days; recall answers feed a baseline / day-7 /
day-30 report with ROI. Learners have no account. Positioning: a **retention instrument**, not
an LMS.

## 4. State (2026-11-26)

| Area | State |
|---|---|
| Marketing | `/`, `/pricing` — honest copy, real lesson sample, pilot form |
| Manager console | `/app`, `/campaigns`, `/campaigns/:id`, `/team`, `/report`, `/audit` |
| Learner surface | `/l/:campaignId/:moduleId` — narration, one recall question, second pass |
| Method | `src/lib/recipe.ts` — Recipe v3.1.0, 7 layers, coprime seeded angle order, rotated answers |
| Channels | `src/lib/channels.ts` — 7 adapters declared, **0 connected** (labelled) |
| Observer | `src/lib/observer.ts` + `/app/atlas` — loops, stalls, unsupported claims |
| Persistence | `localStorage` `cramly:workspace-v1`; no auth, no DB, no model key |
| Checks | `bun run typecheck`, `bun run build`, `bun run tokens` — green at session 6 |

**Docs index:** `docs/AGENT-WORKFLOW.md` (owners, sprints, handoffs) · `docs/RECIPE.md` (the
method and its moat) · `docs/DESIGN-SYSTEM.md` (tokens, psychology per surface) ·
`docs/CHANNELS.md` (adapter contract) · `docs/PRODUCT-PLAN.md` (personas, audit, phases).

## 5. Run it

```bash
export PATH="$HOME/.bun/bin:$PATH"
./scripts/dev-preview.sh 3000     # writes /tmp/imprint-dev.pid, log /tmp/imprint-dev.log
```
The script allows both preview hosts (`*.agent37.app`, `*.freebuff.site`); the proxy sends the
`freebuff.site` Host header and Vite answers 403 without it. **Never** `pkill -f vite` — the
pattern matches your own shell; kill the recorded PID only.

API: `GET /api/health`, `/api/channels`, `/api/recipe` (version + layer names; the prompt text
never leaves the server), `POST /api/pilot`.

Before work: `bun run route "the task"` — route, first call, budget, stop rule.

`bun run archive` builds `/tmp/imprint-workspace.tar.gz` from the manifest in
`scripts/archive.sh`. `audit/` is **included** although `.gitignore` drops it: `.gitignore`
decides what is committed, the archive decides what an auditor receives. The script extracts and
diffs on every run, because a tar writing a file it is reading still exits 0.

## 6. Limits (say them out loud)

- No channel is wired: no Meta business, no Azure bot, no provider keys. Delivery is modelled
  and labelled so on the Atlas, in the composer and in the audit detail.
- No model provider key: lessons come from the recipe composer, not a live LLM call.
- Per-browser `localStorage`; no tenancy, no shared state, no server-side enforcement yet.
- Seeded retention figures are demo history; observed vs modelled vs seeded is stated on the report.

## 7. Session log (one line each, newest last)

- **S1** — Rebuilt the starter as Imprint: tokens, copy, marketing, manager console, worker routes.
- **S2** — Memory + plan; three-persona audit; fixed mobile overflow, hero overlap, unstable ids and the fake sign-off gate; added learner surface, provenance, print CSS, skip link.
- **S4** — Protocol instead of improvisation: `AGENTS.md` (route / budget / stop rule, the root-cause ladder, the delegation packet), `bun run route`, a refusal per agent, and the board B1–B6 with B1/B3/B4 unblocked. Trigger: a 100 KB archive task took four read rounds and duplicated the repo.
- **S5** — Backup as a committed manifest, not a one-liner: `scripts/archive.sh` includes `audit/` (review evidence, not commit material), embeds `MANIFEST.sha256`, and extract-diffs every run. S7: the tracked tarball, `1.MD` and the `/download/workspace.tar.gz` route were removed; archives now live in `/tmp/` only.
- **S6** — Tokenised the last 52 raw hex values, added `success`/`chat-*`/`review-*`/`track` tokens and a `bun run tokens` guard; pushed the tree to `BadushBans/Brain-Fuse` (`b10dd32` already on `main`). Remaining gap: production has never been deployed.
- **S3** — Recipe v3.1.0 (7 layers, seeded angles, rotated answers), 7-adapter channel registry with `/api/channels` + `/api/recipe`, Observer agent and `/app/atlas`, memory rewritten for low-cost upkeep, docs for workflow/recipe/design/channels. The Observer found and we fixed three of S3's own defects: a non-coprime stride repeating titles, a fixed answer position in the seeded campaign, and the owner counted as an audit orphan.

## 8. Next actions (ordered)

1. **Wire one channel for real** — email (Resend) is the cheapest honest first send; then
   WhatsApp templates. Contract and keys: `docs/CHANNELS.md`.
2. **Server truth** — D1 schema + `@freebuff/auth`; move the gate and audit server-side.
3. **Recipe eval set** — 10 subjects, blind review, so v3.2 is a measured change, not a taste one.
4. Backlog: audit pagination (436 rows), disabled-button contrast (fixed in S3), SMS/email
   message-length previews.

Items 3, and the two backlog items, need no credentials — they are unblocked today and are
cards B1, B3 and B4. Nothing waits on a key it does not have to.

## 9. Persona cast (fixed names)

- **Aurelian Kade** — founder. Wedge → loop → compounding asset; audits every number.
- **Tobias Rehn** — ops manager, 60 staff; judges in 90 seconds, asks "does it survive week two?".
- **Killian Vos** — product owner, 21 years Apple, PM Vision Pro. "The learner page is the
  product; the console is the packaging." Owns scope, sequence and the definition of done.
