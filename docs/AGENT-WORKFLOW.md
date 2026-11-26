# Imprint — agent workflow, targets and handoffs

Owner: **Killian Vos**. This file is the operating system for the work: who owns what, what
"done" means, and which day it lands. It is deliberately short enough to read before a session.

---

## 1. The rule that keeps the project honest

> One link in the loop, one owner, one acceptance test. No work starts until the previous link's
> test passes, and no finding is closed without evidence.

Two failure modes this file exists to prevent:

- **Loops** — work that cannot complete because two parts of the product disagree (an approval
  nobody can send, a number with no source, a channel claimed but not wired).
- **Hallucinated plots** — a claim, metric or capability the app cannot produce (a 4.1× headline
  the workspace does not show, a "delivered" event with no adapter).

Both are caught by the **Observer** (`src/lib/observer.ts`, rendered at `/app/atlas`), not by
opinion. A finding carries its evidence and one action; it is closed by changing the product or
by relabelling the claim — never by deleting the check.

## 2. Current sprint — S3 "Method and map" (2026-11-26 → 2026-11-29)

| Deliverable | Owner | Acceptance |
|---|---|---|
| Recipe v3.1.0 in generation (7 layers, seeded angle order, rotated answers) | Curriculum Smith | Two subjects produce different opening weeks; no repeated title in one cycle; correct answers spread across A–D |
| Channel registry, 7 adapters, `/api/channels`, `/api/recipe` | Delivery Warden | Every channel appears with its true status; no channel claims `connected` without credentials |
| Observer + Atlas | Killian / Reality Check | Every finding is derivable from the workspace; zero results render as "no findings", not filler |
| Design map | Craft | `docs/DESIGN-SYSTEM.md` matches the tokens in `src/styles.css` line for line |
| Memory upkeep | Killian | `MEMORY.md` fits on one screen; `bun run context` prints the briefing |

Next: **S4 "First real send"** (2026-11-30 → 2026-12-06), **S5 "Server truth"** (2026-12-07 →
2026-12-13), **S6 "Recipe eval"** (2026-12-14 → 2026-12-19), **S7 "Launchable"** (2026-12-20 →
2026-12-31). Dates are targets, not forecasts; a slipped date is reported at the Friday review.

## 3. Roster

| Agent | Mandate | Owns (files) | Done when |
|---|---|---|---|
| **Observer** *(new)* | Walk the app ahead of the team. Report only loops, stalls and unsupported claims, each with evidence and one action. | `src/lib/observer.ts`, `/app/atlas` | Findings are reproducible from the workspace; the page states clean when it is clean |
| **Retention Analyst** | Measurement integrity: baseline, day 7, day 30, per-person rollups, ROI, provenance | `src/lib/imprint.ts` (metrics/ROI), `/app/report` | Every number traces to an event or is labelled modelled |
| **Curriculum Smith** | The method: recipe layers, angle order, question quality, adaptive reteach | `src/lib/recipe.ts`, generator in `imprint.ts` | Ten subjects generate lessons a domain expert would send unedited |
| **Delivery Warden** | Channel truth: adapters, templates, delivery/read states, retries, opt-out | `src/lib/channels.ts`, worker routes, `docs/CHANNELS.md` | One real handset receives day 1 and the audit shows delivered/read |
| **Trust & Evidence** | Audit trail, RBAC, signed exports, consent, retention | `/app/audit`, audit writes, Phase 2 schema | An auditor accepts the export without a call |
| **Craft** | Design system, type, motion, accessibility, mobile, print | `src/styles.css`, `components/`, `pages/app/ui.tsx` | WCAG AA on every route; console works one-handed at 390 px |
| **Reality Check** | Independent QA from the three personas; regression flows | Browser passes, `MEMORY.md` log | Every release audited from all three lenses before it ships |

## 4. Handoff contract

Every handoff is a single message containing four things — no standup, no document:

1. **What changed** — file and behaviour, one sentence each.
2. **Evidence** — the check that ran and its result (command + exit status, or the browser flow).
3. **What is now true that was not** — the acceptance criterion it satisfies.
4. **What is still false** — limits, unwired parts, numbers still modelled.

The receiving agent may reject a handoff that omits (2) or (4). That is the whole review process.

## 5. Cadence

- **Daily (15 min):** open `/app/atlas`. Clear blockers; assign each watch item to an agent or
  accept it in writing. No new work while a blocker is open.
- **Friday (45 min):** one browser pass at 1440 and 390 px across every route; recipe spot-check
  on one new subject; update `MEMORY.md` and this file's sprint table.
- **Per release:** the four-line handoff, then a commit. Nothing ships from an uncommitted tree.

## 6. Definition of done (product-wide)

A named buyer can sign up, create a campaign, have it reviewed and signed off by a second
person, deliver it to a real channel, receive a reply, see it in the report and export the
evidence — with no demo data in the path and no unlabelled number on screen.

Until then, every screen must say which link is simulated. The Atlas exists so that answer takes
one page, not a meeting.
