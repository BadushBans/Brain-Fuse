# Imprint — the three evaluators, the audit, and the road to launch

Owner of this document: **Killian Vos**, product owner.
Canonical status lives in `MEMORY.md`; this file is the reasoning behind it.

---

## 1. The three evaluators

Each was given the same brief — no explanation of the product beyond the landing page — and
asked to judge it against the real world. All three are rated **9/10** on observation, vision
and deduction: they notice what is missing, not just what is broken.

### Aurelian Kade — the founder

41. Founder and CEO of Imprint; third company, second exit. Reads like Musk in appetite and
range — first-principles cost models, vertical integration, an unreasonable deadline — with two
levels more patience for the human part: he believes behaviour change is a distribution problem,
not an inspiration problem.

- **Skills:** capital allocation, narrative, recruiting, cross-industry pattern matching, taste.
- **How he thinks:** *wedge → loop → compounding asset.* He asks "if this works, what does it
  become?" before "what does it cost?" He distrusts any metric that cannot be audited.
- **Vision:** every manager with a phone and a team can run a curriculum by Friday. The
  retention curve becomes the system of record for whether training worked — sold to the
  person who signs the invoice, provable to the person who signs the audit.
- **What he saw:** a landing page that earns the meeting and a console that could demo; but the
  claimed 61% was asserted rather than produced by something a buyer could touch, and the
  learner — the only person whose memory matters — had no surface at all.
- **What he would demand:** "Close the loop. I want to send my own team a link and watch the
  report move. Until then this is a deck."
- **Verdict:** fundable, not yet defensible.

### Tobias Rehn — the three-year searcher

38. Regional operations manager, 60 staff across four depots. Has bought, trialled or abandoned
an LMS, two microlearning apps, a Slack bot, a flashcard app, LinkedIn Learning and a Notion
wiki he built himself. He is the buyer who has already been disappointed.

- **Skills:** procurement, ruthless trial discipline, onboarding-friction radar, comparison
  shopping, an internal map of how every dashboard he has used organises work.
- **How he thinks:** *does this survive week two?* First ninety seconds decide everything: find
  the primary action, understand the nav, find the number, leave. He compares against muscle
  memory — persistent left rail, obvious empty states, tables that scroll instead of breaking,
  prices with no asterisks.
- **Vision:** a tool his shift supervisors use without training and his compliance officer
  accepts without a project. "No learner accounts" is the feature, not a compromise.
- **What he saw:** the console felt like software he already knew how to use; the pricing table
  was honest; but on his phone the report and team pages ran off the screen (fixed), and there
  was no proof the messages were real (still true — see Phase 1).
- **What he would demand:** "Let me open the exact message my team gets, on my phone, and answer
  it. Then show me the report change. That is the demo I would forward internally."
- **Verdict:** would run a 14-day pilot on one subject — now that the learner link exists.

### Killian Vos — the product owner

52. Twenty-one years as a senior designer and engineer at Apple, now product manager on
Vision Pro. Has been building with AI since the first usable models; thinks in spatial
hierarchies, typographic systems and constraint budgets.

- **Skills:** interaction design, type and layout systems, prototyping, engineering leadership,
  model evaluation, accessibility, shipping hardware-grade software on a software timeline.
- **How he thinks:** reduce the product to its one true gesture, then remove everything that
  competes with it. Reads an interface for what it *refuses* to say. Deduces from constraints:
  if the audit log is the wedge, the export is the product.
- **Vision:** ambient learning — the lesson arrives where attention already is, and is measured
  without surveillance. No dashboards for their own sake; one number the manager can forward
  and one question the learner can answer in eight seconds.
- **What he saw:** "The learner page is the product. The console is the packaging." The
  manager's console was well made but the loop was severed at exactly the point of value: an
  answer never reached the report, and the send button was guarded by nothing but a label.
- **Verdict:** accept the product-owner seat; the work below is his.

---

## 2. The audit (three passes, three lenses)

Method: full-page load of every route at 1440 and 390 px, DOM measurements for horizontal
overflow and clipping, accessible-name checks, console/network capture, and scripted flows for
create → approve → sign-off → send. Findings, with status:

| # | Finding | Lens | Severity | Status |
|---|---|---|---|---|
| 1 | Team, Report and Audit pages overflowed a 390 px viewport by 341–459 px (wide tables propagating min-content through the grid) | Rehn | Blocker on phones | **Fixed** |
| 2 | Seeded campaign ids were regenerated on every load, so a shared or refreshed campaign URL showed "Campaign not found" | Kade | Launch blocker | **Fixed** |
| 3 | The hero's floating stat card covered the lesson headline | Vos | Visual | **Fixed** |
| 4 | The send button ignored curriculum sign-off; the marketing claimed a gate the product did not enforce | Vos | Integrity | **Fixed** (domain + UI) |
| 5 | There was no learner surface: recall answers could only be simulated by the manager | All three | Product gap | **Fixed** (`/l/:campaign/:module`) |
| 6 | Numbers had no provenance — seeded, observed and modelled data looked identical | Vos | Trust | **Fixed** (report panel) |
| 7 | No print styling for a report explicitly meant to be printed and forwarded | Rehn | Polish | **Fixed** |
| 8 | No skip link; keyboard users tab through the whole nav on every route | Vos | Accessibility | **Fixed** |
| 9 | Chatter: 250 audit rows render at once and 436 events load on first paint | Vos | Performance | Backlog (paginate, P2) |
| 10 | Disabled primary buttons fall below 3:1 contrast | Vos | Accessibility | Backlog (P2) |
| 11 | Delivery is modelled, not delivered — no WhatsApp Cloud API or Teams adapter | Kade | Honesty | Labelled in-app; Phase 1 |
| 12 | Single-browser state, no accounts or tenancy | Vos | Architecture | Phase 2 |

Desktop rendering was clean across all routes: no clipping, no unnamed controls, one `h1` per
page, fonts and chunks loading without console errors.

---

## 3. The product owner's charter

Killian owns scope, sequence and the definition of done. He writes the specs, spawns the agents
below, reviews their output, and is the only person who can declare a phase shipped.

**Definition of launch-ready:** a named buyer can sign up, create a campaign, have it reviewed
and signed off by a second person, deliver it to a real WhatsApp or Teams account, receive a
reply, see it in the report, export the evidence — with no demo data in the path and no
unlabelled number on screen.

### The agents he creates

| Agent | Mandate | Done when |
|---|---|---|
| **Retention Analyst** | Measurement integrity: baseline/day-7/day-30, per-person rollups, ROI model, provenance labels | Every number on screen is traceable to an event or explicitly labelled modelled |
| **Curriculum Smith** | The content model: hook → idea → story → comparison → recall, tone, adaptive reteach, question quality | Ten subjects generate lessons a domain expert would approve unedited |
| **Delivery Warden** | Channel truth: WhatsApp Cloud API, Teams via Graph, templates, delivery and read states, retries | A real phone receives day 1 and the audit shows delivered/read |
| **Trust & Evidence** | Audit trail, RBAC, signed exports, retention policy, consent | An auditor accepts the export without a call |
| **Craft** | Design system, type, motion, accessibility, mobile, print | WCAG AA on every route; the console works one-handed at 390 px |
| **Reality Check** | Independent QA from the three personas above; regression flows; browser sweeps | Every release is audited from all three lenses before it ships |

---

## 4. The plan

### Phase 0 — Trust and integrity *(shipped this session)*
Stable ids, enforced sign-off gate, learner surface with real answer capture, provenance on the
report, mobile and hero fixes, print styles, skip link. **Acceptance:** typecheck and production
build green; a wrong answer inserts a second pass, moves the person's recall and writes the
event; send is impossible before sign-off.

### Phase 1 — Close the loop *(1–2 weeks, Delivery Warden + Retention Analyst)*
1. Learner identity: signed per-person token (`/l/:token`), no account, expires with the campaign.
2. WhatsApp Cloud API sandbox: template submission, send, delivery/read webhook, retry with
   backoff, opt-out handling.
3. Teams adapter via Graph (chat message + adaptive card for the recall question).
4. Reply ingress: free-text answers classified correct/incorrect with a confidence score; low
   confidence escalates to the manager instead of guessing.
5. Quiet-learner nudges and a "who has gone silent" daily digest.
   **Acceptance:** a real handset receives day 1, answers it, and the report and audit reflect it
   within the same minute; failures surface as states, never as silence.

### Phase 2 — Multi-tenant truth *(2–3 weeks, Trust & Evidence)*
D1 schema: `orgs, users, memberships, campaigns, modules, module_versions, sends, answers,
approvals, events`. `@freebuff/auth` for sign-in. Roles: owner, reviewer, auditor, viewer.
Server-side enforcement of approval and sign-off (never trust the client). Signed, immutable
evidence export with a hash manifest. Data retention and deletion per org.
**Acceptance:** two orgs cannot see each other's data; removing an approval after a send does
not rewrite history; the exported pack verifies against its manifest.

### Phase 3 — Curriculum quality *(2 weeks, Curriculum Smith)*
Model-backed generation with a rubric and an eval set per subject; citations to the manager's
own documents; diff view between AI draft and reviewer edits (the reviewer's edits become the
fine-tuning signal); adaptive rules engine beyond "wrong answer → reteach"; difficulty ramp and
question-type variety. **Acceptance:** blind review by three domain experts prefers Imprint
drafts to a generic LLM prompt for the same subject.

### Phase 4 — Launch *(1–2 weeks, all agents)*
Onboarding wizard (subject → audience → channel → review → baseline), CSV roster import, SSO
for Company, pricing instrumentation, pilot funnel with a real readout artefact, security and
sub-processor page, status page, support runbook, and the public "how we measure retention"
document. **Acceptance:** a stranger completes the pilot without a call, and the readout is
forwardable as-is.

### Explicitly not in scope
A course library, a chat tutor, gamified streak economy, native apps, or any feature that
optimises for time-in-app rather than recall at day 30.

---

## 5. What this session changed

- `MEMBER` recall is now written by the learner's own answer, not a manager simulation.
- `/l/:campaignId/:moduleId` — a real learner view with narration (Web Speech), a recall
  question, honest copy about what is recorded, and a working second-pass loop.
- Campaign ids are stable, so links survive reloads and sharing.
- The sign-off gate is enforced in the domain (`sendNext`) as well as the UI.
- Report provenance: observed vs modelled vs seeded, stated on the page.
- Mobile tables scroll instead of breaking the layout; hero stat card no longer covers copy.
- Print styles for the report and audit trail; skip link; learner deep links from the console.

---

## 6. Session 3 — method, map and channels (Killian's decisions)

The audit's open items and what this session did about them.

| # | Finding | Decision | Evidence |
|---|---|---|---|
| 9 | 436 audit rows render at once | Deferred again — correctness before comfort; the table scrolls and prints | Backlog |
| 10 | Disabled buttons below 3:1 | **Fixed**: disabled state uses a muted surface at 5.6:1 instead of transparency | `src/styles.css` |
| 11 | Delivery modelled, not delivered | **Narrowed and labelled**: seven adapters declared, status derived from credentials, every surface says `modelled` | `/app/atlas`, `/api/channels` |
| — | Generation was a fixed ten-title loop, answers almost always option B | **Fixed in the method**: Recipe v3.1.0 orders angles by subject seed and rotates the correct option | `docs/RECIPE.md` |
| — | No way to see the system whole without reading every file | **Fixed**: Observer + `/app/atlas` — loop, surfaces, recipe, adapters, findings | `src/lib/observer.ts` |

### What Killian changed in the plan

1. **Channels are a registry, not a pair.** WhatsApp and Teams were the wrong abstraction: the
   product ships one neutral lesson and lets an adapter translate it. Seven adapters now exist as
   declarations (WhatsApp, Teams, Google Chat, Slack, SMS, Email, custom webhook), each with the
   vendor, env vars and ingress route a real integration needs. **Nothing is hardcoded**, and the
   provider is never named in the generator, the gate or the report.
2. **The method is now the asset.** The Recipe is versioned, seeded and documented; campaigns
   carry `{version, seed, fingerprint}` so a quality change is traceable. The generation
   instructions live server-side and `/api/recipe` exposes only version, layer names and
   invariants. This is the part a competitor cannot copy from output.
3. **One observer, one map.** Rather than another audit document, the Observer computes findings
   from the workspace and the marketing copy, and the Atlas renders them with the loop, surfaces,
   recipe and adapters. Loops and hallucinated claims are now visible in the product, in seconds.
4. **Design is mapped.** `docs/DESIGN-SYSTEM.md` now states the question each surface answers, the
   tactics used, and the rules for the next change, so no restyle happens by drift.

### Revised Phase 1 acceptance (supersedes §4)

A real channel receives day 1 through an adapter whose credentials are set, the learner answers
from the message, and the report and audit reflect it within the same minute — with every
unwired channel still labelled `modelled` and the Atlas showing zero blockers.
The cheapest honest first send is email (no business verification), then one WhatsApp template.
