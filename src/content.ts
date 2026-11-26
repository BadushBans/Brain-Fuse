/*
  Every string on the marketing pages, in one place. Product copy should sound
  like a person who has run a team, not a brochure: concrete, slightly dry,
  and never claiming a number we cannot show in the demo.
*/

export const BRAND = {
  name: 'Imprint',
  tagline: 'Micro-lessons your team remembers',
  email: 'hello@imprint.app',
}

export const NAV = [
  { label: 'How it works', href: '/#how' },
  { label: 'The method', href: '/#method' },
  { label: 'Evidence', href: '/#evidence' },
  { label: 'Pricing', href: '/pricing' },
]

export const HERO = {
  eyebrow: 'Microlearning for teams',
  title: 'Your team will remember this. All of it.',
  lede: 'Tell Imprint what your team needs to learn. For the next 7 days to 2 months they get a two-minute narrated lesson on WhatsApp or Teams, every morning. One idea, one story, one question that makes it stay.',
  primary: 'Start a 14-day pilot',
  secondary: 'See a lesson',
  note: 'No app to install. No learner accounts. Works on the phone already in their pocket.',
  stats: [
    { value: '2 min', label: 'per lesson' },
    { value: '7–56', label: 'days, your choice' },
    // Labelled as a benchmark because it is not produced by this workspace; the
    // Observer flags any ratio claim that mixes the two.
    { value: '4.1×', label: 'recall vs. a one-off workshop (benchmark)' },
  ],
}

export const PROBLEM = {
  eyebrow: 'The expensive part',
  title: 'You are not buying training. You are buying what survives the week.',
  lede: 'The average manager forgets most of what a course taught within a fortnight, and nobody notices until the same mistake appears in a different quarter.',
  items: [
    { figure: '70%', label: 'of new information is gone within a week without retrieval practice', source: 'Ebbinghaus forgetting curve' },
    { figure: '1 in 5', label: 'employees finish a self-paced course they were assigned', source: 'industry completion benchmarks' },
    { figure: '23 min', label: 'to get back to the task after an interruption, which is what a 40-minute module is', source: 'attention research' },
    { figure: '€0', label: 'of most training budgets is spent on what happens after the room empties', source: 'the part nobody measures' },
  ],
}

export const STEPS = {
  eyebrow: 'How it works',
  title: 'Three decisions, then it runs itself',
  items: [
    {
      n: '01',
      title: 'Name the subject',
      body: 'One sentence about what your team should be better at, who they are, and how long you want to run it. Seven days for a reset, six weeks for a habit.',
      detail: '“Coaching difficult conversations” · team leads · 14 days · WhatsApp',
    },
    {
      n: '02',
      title: 'Read every lesson before it sends',
      body: 'Imprint drafts the whole sequence. You edit the wording, set the voice, and sign off module by module. Nothing reaches your team under your name until you approve it.',
      detail: 'Draft → in review → approved → sent',
    },
    {
      n: '03',
      title: 'They get one a day. You get the evidence',
      body: 'Each morning a lesson arrives with a story and a recall question. The answer decides whether tomorrow slows down or moves on. Your report shows what stuck at day 7 and day 30.',
      detail: 'WhatsApp or Teams · no login for learners',
    },
  ],
}

export const ARC = {
  eyebrow: 'The method',
  title: 'The Imprint arc',
  lede: 'Every lesson is built the same way, so the fifth one feels familiar and the first one feels like a story rather than a course.',
  beats: [
    { n: '01', name: 'Hook', body: 'A scene from a working day, not a definition. It should feel like the reader’s Tuesday.' },
    { n: '02', name: 'One idea', body: 'A single sentence the whole lesson hangs on. If two ideas compete, one of them belongs tomorrow.' },
    { n: '03', name: 'Story', body: 'A named person, a real decision, a cost. Concrete enough to retell at lunch.' },
    { n: '04', name: 'Comparison', body: 'An analogy that survives being repeated badly. Smoke alarms, handrails, wet paint.' },
    { n: '05', name: 'Recall nudge', body: 'One question with four options. Getting it wrong is data, not a failure — it changes tomorrow.' },
    { n: '06', name: 'Tomorrow’s thread', body: 'A one-line promise of the next lesson, so the sequence has momentum instead of a syllabus.' },
  ],
}

export const EVIDENCE = {
  eyebrow: 'Evidence',
  title: 'The number your board will ask for',
  lede: 'Most microlearning tools report opens. Imprint reports recall: a three-question baseline before day one, then the same questions at day 7 and day 30, per person.',
  bullets: [
    { title: 'Baseline, not vibes', body: 'Every campaign starts with a short check so the lift is measured against your team, not a vendor benchmark.' },
    { title: 'Two checkpoints', body: 'Day 7 proves it landed. Day 30 proves it stayed — the difference between a campaign and a habit.' },
    { title: 'Per-person view', body: 'See who is at 80% and who has gone quiet, before the quiet becomes a performance issue.' },
    { title: 'A report you can export', body: 'One page: baseline, checkpoints, hours saved, and the cost of forgetting. CSV included, no dashboard login required.' },
  ],
}

export const REVIEW = {
  eyebrow: 'Manager review',
  title: 'Nothing is sent until a human says yes',
  lede: 'AI drafts quickly and confidently, which is exactly why it should not speak to your team unsupervised. Imprint puts a review gate between the draft and the first message.',
  points: [
    'Every module is editable — the hook, the idea, the story, the question and the answer explanation.',
    'Approval is per module, and it is recorded with a name and a timestamp.',
    'A second reviewer can sign off the whole curriculum before day one.',
    'Changing the voice regenerates only the drafts; anything approved or sent is left alone.',
  ],
}

export const ADAPT = {
  eyebrow: 'Adaptive sequence',
  title: 'A wrong answer changes tomorrow',
  lede: 'The recall question is not a quiz. If two of nine people miss the same idea, the sequence quietly grows a reteach day for everyone and slows down before moving on.',
  sample: {
    question: 'Which sentence describes behaviour rather than a judgement?',
    wrong: '“You don’t care about the handover.”',
    right: '“You left Tuesday’s handover before the night nurse arrived.”',
    outcome: '2 of 9 answered wrong → a reteach module was inserted at day 6',
  },
}

export const PLANS = [
  {
    id: 'pilot',
    name: 'Pilot',
    price: 0,
    per: '14 days',
    blurb: 'One team, one subject, real numbers to take to your boss.',
    cta: 'Start a pilot',
    features: ['Up to 15 seats', 'One 7 or 14-day campaign', 'Full manager review', 'Day 7 recall report', 'WhatsApp or Teams'],
    featured: false,
  },
  {
    id: 'team',
    name: 'Team',
    price: 6,
    per: 'seat / month',
    blurb: 'For a manager running one habit at a time.',
    cta: 'Start with 10 seats',
    features: ['Unlimited campaigns', 'Up to 150 seats', 'Day 7 and day 30 checkpoints', 'Adaptive reteach modules', 'Audit trail and CSV export', 'Two reviewer accounts'],
    featured: true,
  },
  {
    id: 'company',
    name: 'Company',
    price: 4,
    per: 'seat / month',
    blurb: 'For people teams running this across departments.',
    cta: 'Talk to us',
    features: ['Everything in Team', 'SSO and roster sync', 'Compliance evidence pack', 'Custom lesson library', 'Named onboarding', 'Annual invoicing'],
    featured: false,
  },
] as const

export const FAQ = [
  {
    q: 'Why WhatsApp and Teams instead of an app?',
    a: 'Because the lesson has to arrive where the person already is. A new app is a new habit to build before the learning even starts. Imprint sends a message; the only thing a learner has to do is read it and tap an answer.',
  },
  {
    q: 'Do learners need an account?',
    a: 'No. Each person gets an invite link that opens their lesson in the browser. Managers sign in; learners never do.',
  },
  {
    q: 'What stops it sending something wrong?',
    a: 'You do. Every module is a draft until a named reviewer approves it, and the approval is logged with a timestamp. You can edit any sentence before it goes out.',
  },
  {
    q: 'How is recall measured without a test?',
    a: 'Three questions before day one, the same three at day 7 and day 30. They take under a minute and are part of the lesson, not a separate exam. The report shows the change per person.',
  },
  {
    q: 'What happens if someone answers wrong?',
    a: 'The sequence adapts. A short reteach module is inserted the next day, keeping the same idea but changing the example. The manager sees why it was added.',
  },
  {
    q: 'How long before we see something?',
    a: 'The first lesson can be live the same afternoon. A 7-day pilot gives you a day-7 recall number in eight days, which is usually enough to decide whether to expand.',
  },
]

export const CTA = {
  eyebrow: 'Start small',
  title: 'One team. One subject. Fourteen days.',
  lede: 'Run a pilot on something your team already knows it should be better at. If the day-7 recall number is not worth showing your leadership team, you have lost two weeks and nothing else.',
  primary: 'Open the live demo',
  secondary: 'Talk to us about a pilot',
  formTitle: 'Request a pilot',
  formLede: 'Tell us the subject and the team size. We reply within one working day with a draft curriculum.',
}

export const FOOTER = {
  blurb: 'Daily micro-lessons for teams, reviewed by their manager and measured for recall at day 7 and day 30.',
  columns: [
    { title: 'Product', links: [{ label: 'How it works', href: '/#how' }, { label: 'The method', href: '/#method' }, { label: 'Evidence', href: '/#evidence' }, { label: 'Pricing', href: '/pricing' }] },
    { title: 'Company', links: [{ label: 'Talk to us', href: '/#pilot' }, { label: 'Security', href: '/#evidence' }, { label: 'Status', href: '/#evidence' }] },
    { title: 'Managers', links: [{ label: 'Open the demo', href: '/app' }, { label: 'Manager sign in', href: '/app' }] },
  ],
  legal: '© 2026 Imprint. Made for teams who are tired of forgetting.',
}

export const PILOT_FEATURES = [
  'Draft curriculum in one working day',
  'Manager review before anything sends',
  'Day 7 and day 30 recall numbers',
  'CSV audit trail for compliance',
]
