# The Imprint Recipe — the method, and why it is hard to copy

Recipe **v3.1.0** · released 2026-11-26 · code: `src/lib/recipe.ts` · public face: `GET /api/recipe`

---

## 1. What it is

A lesson is not the asset. The **sequence of cognitive operations** that produces a lesson is the
asset. The Recipe names seven layers, each with one job, one hard rule and one named failure mode,
applied in order to every module regardless of subject, tone or length.

| # | Layer | Job | Rule | Fails when |
|---|---|---|---|---|
| 1 | Knowledge gap | Interrupt autopilot | Open on a scene from their week, never a definition, under 30 words | The hook summarises the lesson — it becomes a table of contents |
| 2 | Reframe | Crack the existing model | State the common belief, then the truer one; it must be arguable | Nobody disagrees with it, so it changes nothing |
| 3 | Memory anchor | Plant one retrievable element | Exactly one: named person, sourced number, or an analogy that survives retelling | A list of four anchors means no anchor |
| 4 | Provocation | Leave one thing open | End on a question about their own week plus one quotable line | A tidy summary closes the loop and thinking stops |
| 5 | Retrieval | Reinforce through recall | One first-person situation, four options, one plausible trap, position rotated | "What was the point of this lesson" measures attention, not memory |
| 6 | Precision | Make the reveal teach | Wrong reveal names the error and its cost; right reveal adds one new thing | A reveal that only says "correct" wastes full attention |
| 7 | Spacing | A sequence that remembers yesterday | Daily cadence, thread to tomorrow, wrong answer inserts a reteach before the next idea | Daily delivery with no adaptation is a newsletter |

**Invariants** (checked at generation time, published at `/api/recipe`):

1. One idea per module. A second idea belongs to another day.
2. No definition before an example.
3. Every checkable claim is a story, not a statistic we cannot source.
4. The question tests application, not recall of wording.
5. A wrong answer produces a reteach, never a repeat.
6. Nothing sends without a named human approval.

## 2. Why it cannot be replicated by copying output

The pilot draft was right about the shape of the moat, and it applies here with three additions:

- **Seeding, not templates.** Angles are ordered by `seedOf(subject)`, so two subjects open
  differently and one campaign never repeats a title inside its opening cycle. Copying one
  sequence gives a competitor one sequence, not the method.
- **Answer-position rotation.** `placeAnswer` moves the correct option by a seeded offset. A
  learner cannot pass by learning "it is always B" — the tell-tale of generated quizzes (and the
  exact defect the Observer flags if it ever reappears).
- **Versioned method.** Every campaign records `{version, seed, fingerprint}`. A quality
  regression is traceable to a method change, and a v3.2 needs an eval set, not a hunch.

What remains copyable is the *format*. What does not is the ordering, the constraint set, the
adaptation rules, and the data about which subjects actually move recall at day 30. Distribution,
review habit and that data are the compounding part.

## 3. Where the text lives (non-negotiable)

- The layer **rules** are in the app so reviewers can read what they are approving.
- The generation **instructions** live server-side only, referenced by version. They are never
  returned by an API, embedded in a client bundle, or committed to a marketing page.
- The reasoning is documented here; the prompt is not.

## 4. Quality gate before a module is shown

A generated module is rejected if any of these is false: hook under 30 words; idea is one
sentence; story contains a named actor and a cost; comparison is present; exactly four options;
one option is a plausible trap; reveal is non-empty; answer index is not the same as the previous
module. Three failures in a row flags the subject for human review instead of retrying forever.

## 5. Changing the recipe safely

1. Bump `version` in `src/lib/recipe.ts`; never mutate a released version in place.
2. Add the changed layer's before/after to the eval set (10 subjects × 3 reviewers).
3. Ship behind the version record so old campaigns keep their original fingerprint.
4. Update this file in the same commit.

## 6. Compared with the NUDGE pilot draft (never rolled out)

| Dimension | NUDGE draft | Imprint v3.1.0 |
|---|---|---|
| Core promise | Rewire memory through a 5-layer content matrix | Same premise, narrower: a retention instrument with a measured day-30 curve |
| Method | Curiosity → reframe → anchor → provocation → precision quiz | Those five, plus **spacing** (a sequence that adapts) and **precision as a separate reveal layer** — the quiz is where learning happens, not where it is checked |
| Anti-replication | Prompt server-side; moat = distribution + brand + completion data | Same, plus seeding, rotated answers, versioned fingerprints, and an Observer that flags template smell |
| Channels | WhatsApp → Teams → Google Chat, channel-agnostic by design | Seven adapters declared (WhatsApp, Teams, Google Chat, Slack, SMS, Email, custom webhook); neutral payload; nothing hardcoded |
| Unit | Module, 60-second quiz, 4 minutes | Daily lesson, 2 minutes, one question; adaptivity inserts a reteach |
| Buyer | Sales teams; tutor pays, learner free | Manager with a team of 5–500; seat pricing; learner never logs in |
| Gate | Tutor reviews before send | Reviewer approval **plus** curriculum sign-off, enforced in the domain |
| The honest gap | Validation sprint before code | Same discipline: the Atlas labels what is modelled, so the pilot cannot overclaim |

Kept from the draft: the learner never pays, never installs, never logs in; the channel must
never be hardcoded; the prompt is a trade secret; the quiz is the product moment. Rejected: the
five-layer matrix stopping at the quiz (no spacing, no adaptation), and a single fixed sequence
per topic.
