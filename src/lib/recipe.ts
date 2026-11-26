/*
  The Imprint Recipe — the part a competitor cannot copy by reading our output.

  A copy of a lesson is not a copy of the method. The method is seven cognitive
  layers, each with one job, a hard rule and a named failure mode, applied in
  order to every module. Tone and length are surface settings; they change the
  voice, never the layers.

  Two deliberate properties:
  - It is versioned. A module records the recipe version that produced it, so a
    quality regression can be traced to a change in method rather than guessed at.
  - It is seeded, not random. The same subject and length always produce the same
    sequence, but two different subjects do not produce the same sequence. That
    kills the tell-tale "template smell" of a fixed ten-day loop.
*/

export type RecipeLayer = {
  n: number
  id: string
  name: string
  job: string
  rule: string
  failure: string
}

export const RECIPE = {
  id: 'imprint-arc',
  version: '3.1.0',
  released: '2026-11-26',
  /** Operators that must hold for every generated module. */
  invariants: [
    'One idea per module. A second idea belongs to another day.',
    'No definition before an example.',
    'Every claim a learner could check must be a story, not a statistic we cannot source.',
    'The recall question tests application, not recall of wording.',
    'A wrong answer must produce a reteach, never a repeat.',
    'Nothing is sent without a named human approval.',
  ],
  layers: [
    {
      n: 1,
      id: 'gap',
      name: 'Knowledge gap',
      job: 'Interrupt the autopilot with something the reader did not know they did not know.',
      rule: 'Open on a scene from their working week, never on a definition. Under 30 words.',
      failure: 'A hook that summarises the lesson is a table of contents, not a gap.',
    },
    {
      n: 2,
      id: 'reframe',
      name: 'Reframe',
      job: 'Crack the model they already hold so the new idea has somewhere to land.',
      rule: 'State the common belief, then the truer one. The reframe must be arguable.',
      failure: 'A reframe nobody disagrees with changes nothing.',
    },
    {
      n: 3,
      id: 'anchor',
      name: 'Memory anchor',
      job: 'Plant one vivid, specific element built for retrieval weeks later.',
      rule: 'Exactly one: a named person, a number with a source, or an analogy that survives being retold badly.',
      failure: 'A list of four anchors means there is no anchor.',
    },
    {
      n: 4,
      id: 'provocation',
      name: 'Provocation',
      job: 'Leave one thing unresolved so the brain keeps working after the message closes.',
      rule: 'End on a question about their own week, plus one quotable line.',
      failure: 'A tidy summary closes the loop and the thinking stops.',
    },
    {
      n: 5,
      id: 'retrieval',
      name: 'Retrieval',
      job: 'Reinforce the anchor through active recall under mild pressure.',
      rule: 'One first-person situation, four options, one plausible trap, answer position rotated.',
      failure: 'Asking "what was the point of this lesson" measures attention, not memory.',
    },
    {
      n: 6,
      id: 'precision',
      name: 'Precision',
      job: 'Make the reveal teach whether the answer was right or wrong.',
      rule: 'The wrong-answer reveal names the error and its cost; the right-answer reveal adds one new thing.',
      failure: 'A reveal that only says "correct" wastes the only moment of full attention.',
    },
    {
      n: 7,
      id: 'spacing',
      name: 'Spacing',
      job: 'Turn a lesson into a sequence that knows what happened yesterday.',
      rule: 'One lesson per day, thread to tomorrow, and a wrong answer inserts a reteach before the next idea.',
      failure: 'Daily delivery with no adaptation is a newsletter.',
    },
  ] satisfies RecipeLayer[],
}

/** FNV-1a, so a subject always maps to the same seed on every machine. */
export function seedOf(subject: string, audience = ''): number {
  let h = 0x811c9dc5
  const s = `${subject.trim().toLowerCase()}|${audience.trim().toLowerCase()}`
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return Math.abs(h)
}

const HEX = '0123456789abcdef'
export function fingerprint(subject: string, days: number): string {
  let h = seedOf(subject, String(days))
  let out = ''
  for (let i = 0; i < 6; i++) {
    out += HEX[h % 16]
    h = Math.floor(h / 16) + (h % 7)
  }
  return out
}

export type RecipeMeta = { version: string; seed: number; fingerprint: string }

export function recipeMeta(subject: string, days: number): RecipeMeta {
  return { version: RECIPE.version, seed: seedOf(subject), fingerprint: fingerprint(subject, days) }
}

/**
 * Which teaching angle each day uses. Deterministic per subject, so two
 * campaigns on different subjects do not surface the same titles in the same
 * order — the "generated content" tell the pilot draft warns about.
 */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

export function angleOrder(subject: string, days: number, count: number): number[] {
  const seed = seedOf(subject)
  // The stride must be coprime with the number of angles or the cycle closes
  // early and titles repeat inside the first lap (found by the Observer: a
  // stride of 2 over 10 angles visits the same 5 titles twice).
  const strides = [3, 7, 1, 9, 11, 13, 17, 19].filter((s) => s < count && gcd(s, count) === 1)
  const stride = strides.length ? strides[seed % strides.length] : 1
  const start = seed % count
  return Array.from({ length: days }, (_, i) => (start + i * stride) % count)
}

/** Move the correct option to a seeded position, so C is not always right. */
export function placeAnswer<T>(options: T[], answer: number, seed: number): { options: T[]; answer: number } {
  if (options.length < 2) return { options, answer }
  const target = seed % options.length
  if (target === answer) return { options, answer }
  const next = options.slice()
  const [correct] = next.splice(answer, 1)
  next.splice(target, 0, correct)
  return { options: next, answer: target }
}

/** Days where a layer does extra work: the opening reframe and the closing provocation. */
export function emphasis(day: number, days: number): string {
  if (day === 1) return 'reframe'
  if (day === days) return 'provocation'
  if (day % 7 === 0) return 'spacing'
  return 'anchor'
}
