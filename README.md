# Imprint: micro-lessons your team remembers

A B2B microlearning product for managers. A manager names a subject and a team;
Imprint drafts a daily sequence of two-minute lessons, the manager reviews and
approves every one, and they arrive on WhatsApp or Microsoft Teams for 7 days to
2 months. The product's claim is measured recall, not open rates.

This repository is the working demo: a marketing site plus the manager
workspace, with seeded data and a deterministic lesson generator. No model is
called, no database is needed and nothing leaves the browser.

```sh
bun install
bun run dev        # http://localhost:5333
bun run typecheck
bun run build
```

## Screens

| Route | What it is |
| --- | --- |
| `/` | Landing: hero with a real lesson, the cost of forgetting, how it works, the Imprint arc, the recall report, manager review, adaptive reteach, pricing, FAQ, pilot request |
| `/pricing` | Per-seat plans, feature comparison, how a 14-day pilot runs |
| `/app` | Manager overview: recall, live campaigns, review queue, people to check in on, evidence feed |
| `/app/campaigns` | All campaigns plus the composer that drafts a sequence |
| `/app/campaigns/:id` | Curriculum review: the sequence, a learner-phone preview, per-module editing, approval, sign-off, tone, send, recall simulation |
| `/app/team` | Roster with baseline/latest recall, channel, add and remove |
| `/app/report` | Recall by campaign, per-person table, ROI calculator, CSV and print |
| `/app/audit` | Append-only event log with filters and evidence export |

## The four things this demo actually proves

1. **Measurement.** A baseline check, a day-7 checkpoint and a day-30 retention
   check, per person, rolled up into the report and the ROI model.
2. **Adaptivity.** A wrong recall answer inserts a reteach module after that day,
   renumbers the sequence and records why it exists.
3. **Review.** Every module is a draft. Nothing can be sent until a named
   reviewer approves it, and the approval is timestamped. Changing the voice
   regenerates drafts only — sent modules are untouched.
4. **Evidence.** Sends, deliveries, reads, replies, approvals and adaptations are
   an append-only log you can export as CSV.

## Where things live

- Product copy and plans: `src/content.ts`.
- Workspace model, seed data, lesson generator, metrics, ROI, adaptivity and CSV:
  `src/lib/imprint.ts`. This is the file to port to D1.
- Design tokens and components: `src/styles.css`, `src/components/`.
- Marketing sections: `src/pages/Home.tsx`, `src/pages/Pricing.tsx`.
- Manager app: `src/pages/app/`.
- Form rules shared with the Worker: `src/shared/validate.ts`.

State is stored in localStorage under `cramly:workspace-v1` (the namespace is a
leftover from the starter). The account menu in the app has **Reset demo data**.

## Worker routes

| Route | Body | Answers |
| --- | --- | --- |
| `GET /api/health` | | `{ ok: true }` |
| `POST /api/pilot` | `{ name, email, company, subject, seats, channel, notes }` | 200 with a pilot summary, 422 with field errors |
| anything else under `/api/` | | 404 JSON |

## Making it real

- Move `Workspace` to D1 (`teams`, `members`, `campaigns`, `modules`,
  `deliveries`, `approvals`, `responses`) and sign managers in with
  `@freebuff/auth`.
- Replace `generateModules` with a model call grounded in the customer's own
  material, keeping the same module shape so review and measurement do not change.
- Replace `sendNext` with a daily scheduled Worker and the WhatsApp Cloud API or
  Microsoft Graph; write the returned message id into the audit log.
- Add a learner reader at `/l/:token` that authenticates by invite token, and
  record the recall answer server-side before adapting the sequence.
