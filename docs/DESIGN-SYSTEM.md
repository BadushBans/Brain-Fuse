# Imprint — design system and the reasoning behind it

Owner: **Craft**, reviewed by Killian Vos. Tokens live in `src/styles.css`; this file explains
*why* they are those values, so a change is a decision rather than a preference.

---

## 1. Method: Apple's three principles, applied to a B2B tool

| Principle | What it means here | Where you can see it |
|---|---|---|
| **Clarity** | One primary action per screen; the number that matters is the largest object on the page | Dashboard leads with recall lift; campaign detail leads with the gate; learner page leads with the idea |
| **Deference** | The interface recedes; the lesson, the evidence and the person's name do the talking | Warm paper background, hairline rules, no gradients behind content, no decorative dashboards |
| **Depth** | Hierarchy is spatial, not decorative: what is foreground is what you must act on | Elevated panels for actions, flat panels for reference, mono labels for provenance |

Three supporting rules that keep it coherent:

1. **One accent.** Indigo only for action and current state. Amber only for "needs a human"
   (draft, adaptive, watch). Red only for destruction and blockers. Nothing else gets colour.
2. **Type does the hierarchy, not weight.** Fraunces for the one idea or the page title; Inter
   for everything readable; JetBrains Mono for provenance, counts, fingerprints and route names.
3. **Nothing is explained twice.** If a control needs a paragraph, the control is wrong.

## 2. Tokens (source of truth: `src/styles.css`)

**Colour — surfaces.** `bg #f6f4ee` (paper), `night #efeae0` (rail), `panel #fffdf8` (card),
`panel-2 #faf7f0` (inset), `raised #f1ece1` (track). Text: `fg #16171b`, `soft #34373e`,
`muted #5b5f68`, `faint #868a91` — four steps, each ≥4.5:1 on paper for body sizes, faint used
only for ≥11px mono labels where it still clears 4.5:1 on panel.

**Colour — semantics.** Action `indigo #3538b8` (hover `#2b2ea0`); needs-human `day #b45309`;
destructive `danger #b42318`. Brand surfaces never use a second green: green is not in the
brand's voice. The one exception is **`success`** (`#1f7a4d`, soft `#eaf6ef`), used only in the
learner's recall card, where "correct" is a functional signal that must not depend on reading
the copy. It never appears on a marketing surface.

**Colour — supporting surfaces.** `review` (`#16171b` with `review-fg/-soft/-quiet/-faint/-accent`)
is the dark curriculum-review panel on the landing page; `chat-whatsapp` / `chat-default` are the
wallpapers behind the learner card, one per adapter; `track` is a bar with no semantic tone.
Every one of these is a token, not a value in a component.

**Shape.** Control 10px, card 18px, panel 24px, pill 999px; squircled corners via
`corner-shape` where supported. Radii are a hierarchy device: the closer to an action, the
tighter the corner.

**Type scale.** Display `clamp(28px, 3vw, 38px)` page titles, 32px stat figures, 19–22px
headline inside a lesson; body 13–14px / 1.65; mono 10–11px with 0.1em tracking for labels. The
learner lesson renders at 19px display and 13.5px body — sized for a phone held at arm's length,
not a desktop window.

**Motion.** `--ease-brand` 260ms for state, 760ms for entrance only, and everything collapses
under `prefers-reduced-motion`. Motion never carries meaning that colour or copy does not.

**Elevation.** Three shadows only: card (resting), float (one thing above the page), glow
(primary action). Anything else is decoration and gets removed.

## 3. Per-surface psychological brief

The design is tactical: each surface answers a different question in the buyer's or learner's
head, so it is built differently on purpose.

| Surface | The question it must answer | Tactics |
|---|---|---|
| `/` landing | "Is this real, and is it for someone like me?" | A real lesson rendered as it arrives, not a screenshot of a dashboard. Specificity as credibility: named person, real cost, a number with a source. One pilot ask, repeated twice, never four times |
| `/pricing` | "What will this cost me, exactly?" | Seats, not logins. No asterisks, no "contact us" on the middle tier. The pilot is genuinely free and says so |
| `/app` dashboard | "What needs me today?" | Three states only: live, waiting on review, gone quiet. The next action is a button, not a link |
| `/app/campaigns/:id` | "What am I approving, and what happens if I don't?" | The gate is stated before the sequence. The lesson preview is the dominant object; the editor is available, not in the way |
| Learner page | "Can I answer this in eight seconds?" | One idea, one question, four full-width targets (min 48px). No login, no nav, no upsell, no progress bar guilt |
| `/app/report` | "Can I forward this without being embarrassed?" | Provenance above the fold, print CSS, CSV. Every figure carries its source type |
| `/app/atlas` | "Where are we, honestly?" | Read-only. Findings with evidence. No score, no gamification — the page must be safe to show an auditor |

**Retention psychology, used deliberately:** a daily arrival with a variable story and a
consistent question shape (habit loop); a named actor and a cost in every story (narrative
transport, which is what makes an idea retellable); retrieval before the reveal (testing effect);
one unresolved thought at the end (Zeigarnik); and a visible commitment with an owner and a date
at the close of a difficult conversation (implementation intention).

## 4. Accessibility baseline

- Focus visible on every interactive element; 2px indigo with 3px offset, never removed.
- Keyboard: skip link, one `h1` per page, `<main>` focus on navigation, `aria-current` on the rail.
- Touch: 44px minimum targets, 48px on the learner page.
- Disabled controls keep ≥3:1 contrast by using a muted surface rather than transparency
  (changed in S3 — transparency was reading as "broken", not "not yet").
- Tables scroll inside their panel (`min-w-0` on the panel), never break the page at 390px.
- Print: rail, nav and buttons drop out; the report and audit trail keep their numbers.

## 5. Change log (mapped, not drifted)

| Session | Change | Reason |
|---|---|---|
| S1 | Tokens, Fraunces/Inter/JetBrains pairing, warm paper surfaces, one accent | The starter's default theme read as a consumer study app; B2B needs calm authority |
| S2 | Mobile table fix (`min-w-0`), hero stat card restacked, print CSS, skip link | Three real defects from the persona audit |
| S3 | Channel-aware lesson chrome (accent, avatar, read-receipt state per adapter); recipe fingerprint in the campaign header; Atlas surface; disabled-state contrast | Channels are now plural, so the mock must not look WhatsApp-only; provenance belongs where the decision is made |
| S3 | Mono labels for fingerprints and route names | Provenance should be findable at a glance and clearly distinct from marketing copy |
| S6 | Every raw hex removed from components; `success`, `chat-*`, `review-*` and `track` added as tokens; `bun run tokens` guards the rule | 52 hardcoded values meant the token layer was the source of truth in name only — a retheme would have missed the landing review panel and the learner card |

## 6. Rules for the next change

1. New colour only if an existing semantic cannot carry the meaning.
2. New shadow, radius or duration only by replacing one, never adding one.
3. A new surface must state its one question in this file before it is built.
4. If a design change makes a claim easier to believe than to verify, it is the wrong change.
