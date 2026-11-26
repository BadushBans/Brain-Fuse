import { CHANNEL_LABEL, type ChannelId } from './channels'
import { angleOrder, placeAnswer, recipeMeta, seedOf, type RecipeMeta } from './recipe'
import { useStored } from './storage'

/*
  The workspace is the whole demo: one organisation, its people, its campaigns
  and an append-only delivery log. Everything is deterministic so the demo is
  identical on every machine, and everything is stored in localStorage under
  `cramly:workspace-v1` (the storage namespace is a leftover from the starter).

  Four things live here that the student app never had:
  1. measurement  - a baseline check per campaign plus checkpoints at day 7 and
                    day 30, rolled up per person and into an ROI report.
  2. adaptivity   - a wrong recall answer inserts a reteach module into the
                    sequence and renumbers the remaining days.
  3. review       - modules are drafts until a named manager signs them off;
                    only approved modules can be sent.
  4. audit        - every send, read, reply and approval is an append-only log
                    entry that can be exported as evidence.
*/

export type Channel = ChannelId
export { CHANNEL_LABEL }
export type Tone = 'direct' | 'warm' | 'playful'
export type ModuleStatus = 'draft' | 'approved' | 'sent'

export type Recall = { question: string; options: string[]; answer: number; why: string }

export type Module = {
  id: string
  day: number
  title: string
  hook: string
  idea: string
  story: string
  comparison: string
  recall: Recall
  thread: string
  status: ModuleStatus
  sentAt?: string
  adaptive?: { fromDay: number; reason: string }
}

export type Member = {
  id: string
  name: string
  role: string
  channel: Channel
  baseline: number
  latest: number | null
  replies: number
}

export type ReviewRecord = { reviewer: string; role: string; at: string }

export type Campaign = {
  id: string
  subject: string
  audience: string
  goal: string
  days: number
  channel: Channel
  tone: Tone
  /** Which version of the recipe drafted this sequence, and its deterministic seed. */
  recipe: RecipeMeta
  createdAt: string
  owner: string
  baseline: number
  checkpoint7: number | null
  checkpoint30: number | null
  status: 'review' | 'live' | 'complete'
  modules: Module[]
  review: ReviewRecord | null
}

export type EventKind = 'sent' | 'delivered' | 'read' | 'replied' | 'answered' | 'missed' | 'approved' | 'adapted'

export type AuditEvent = {
  id: string
  at: string
  member: string
  day: number
  channel: Channel
  event: EventKind
  detail: string
}

export type Workspace = {
  org: string
  owner: string
  ownerRole: string
  members: Member[]
  campaigns: Campaign[]
  log: AuditEvent[]
}

export type NewCampaign = {
  subject: string
  audience: string
  goal: string
  days: number
  channel: Channel
  tone: Tone
}

/* ------------------------------------------------------------------ utils */

let counter = 0
export function uid(prefix = 'id') {
  counter += 1
  return `${prefix}-${Date.now().toString(36)}-${counter}`
}

const DAY = 86_400_000
const ago = (days: number, hour = 9) => {
  const d = new Date(Date.now() - days * DAY)
  d.setHours(hour, 12, 0, 0)
  return d.toISOString()
}

export function prettyDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function prettyDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function pct(n: number) {
  return `${Math.round(n)}%`
}

/* --------------------------------------------------- the Imprint arc (copy) */

const TONE_OPEN: Record<Tone, string> = {
  direct: '',
  warm: 'No rush here. Read it twice if you like. ',
  playful: 'Fair warning: this one is annoyingly hard to unsee. ',
}

const TONE_CLOSE: Record<Tone, string> = {
  direct: '',
  warm: ' You already do most of this. This is the last ten percent.',
  playful: ' That’s the whole trick. Yes, really.',
}

function withTone(body: string, tone: Tone) {
  return `${TONE_OPEN[tone]}${body}${TONE_CLOSE[tone]}`
}

/* ------------------------------------------------------------- the seed */

const CURATED: Omit<Module, 'id' | 'status' | 'day'>[] = [
  {
    title: 'The conversation you keep postponing',
    hook: 'There’s a conversation you’ve rehearsed in the shower three times this month. It still hasn’t happened.',
    idea: 'Most difficult conversations are difficult because of the delay, not the topic.',
    story:
      'Priya, an operations lead, waited six weeks to tell a strong performer that his tone in meetings was costing him a promotion. By then he had read her silence as approval, so the feedback arrived as a betrayal. The conversation took eleven minutes. The repair took three months.',
    comparison: 'Feedback is a smoke alarm. A week late it stops being a warning and becomes an accusation.',
    recall: {
      question: 'What usually makes a difficult conversation difficult?',
      options: ['The other person’s reaction', 'The delay before having it', 'The paperwork around it', 'The manager’s seniority'],
      answer: 1,
      why: 'Delay lets silence build a story that the other person then has to unlearn.',
    },
    thread: 'Tomorrow: how to open in the first thirty seconds.',
  },
  {
    title: 'The first thirty seconds',
    hook: 'You sit down, they ask “Is everything okay?”, and your carefully planned sentence evaporates.',
    idea: 'Name the purpose of the conversation in one sentence before anyone has to guess it.',
    story:
      'A new team lead at a logistics firm opened with: “I want to talk about the handover, because two shipments went out wrong, and I’d rather fix the process than the person.” The engineer visibly relaxed. Same message, no ambush.',
    comparison: 'An unclear opening is a door with no handle: people push at it, then walk away.',
    recall: {
      question: 'What should the first sentence of a hard conversation do?',
      options: ['Soften the blow', 'State the purpose plainly', 'Ask how they are', 'List the evidence'],
      answer: 1,
      why: 'People can handle bad news; they cannot handle not knowing what the conversation is about.',
    },
    thread: 'Tomorrow: why “you’re being difficult” is a story, not a fact.',
  },
  {
    title: 'Separate the behaviour from the story',
    hook: 'He’s careless. She’s difficult. We label in a heartbeat, then spend an hour arguing about the label.',
    idea: 'Describe what happened and let the other person supply the reason.',
    story:
      'A hospital manager replaced “you’re not a team player” with “in Tuesday’s handover you left before the night nurse arrived.” The nurse’s reason was a childcare pickup. The fix was a rota change, not a personality overhaul.',
    comparison: 'A camera records the scene; a novelist invents the motive. Be the camera first.',
    recall: {
      question: 'Which sentence describes behaviour rather than a judgement?',
      options: ['You’re not a team player', 'You don’t care about the handover', 'You left Tuesday’s handover before the night nurse arrived', 'You’re always difficult'],
      answer: 2,
      why: 'It names a time, a place and an action that can be checked and changed.',
    },
    thread: 'Tomorrow: the question that turns a defence into a conversation.',
  },
  {
    title: 'Ask before you assert',
    hook: 'You have the facts, the timeline and three witnesses. The moment you present them, the conversation becomes a trial.',
    idea: 'Ask what they saw before you tell them what you saw.',
    story:
      'A support manager was sure an agent had ignored a priority ticket. She asked, “Walk me through that afternoon.” The agent had been locked out of the queue tool after a password reset. The process had failed, not the person.',
    comparison: 'Evidence without a question is a prosecution. Evidence after a question is a diagnosis.',
    recall: {
      question: 'Why ask before presenting your evidence?',
      options: ['To be polite', 'To catch them lying', 'Because they may know something that changes the facts', 'To delay the conversation'],
      answer: 2,
      why: 'A question can reveal a cause that no amount of evidence would have shown.',
    },
    thread: 'Tomorrow: what to do after the conversation goes badly.',
  },
  {
    title: 'Repair is a separate conversation',
    hook: 'You said the thing. It landed wrong. Now what?',
    idea: 'Repair is its own conversation, not an apology bolted onto the end of the first one.',
    story:
      'A regional manager’s feedback about “poor judgement” left a store lead in tears. Two days later she came back with: “I described the decision badly. What I meant was the timing, and here’s what I should have said.” They kept the relationship; they changed the wording.',
    comparison: 'A broken bone needs a second appointment to set. So does a conversation.',
    recall: {
      question: 'What makes repair different from apologising?',
      options: ['It is longer', 'It names what was meant and what should have been said', 'It happens in writing', 'It involves HR'],
      answer: 1,
      why: 'Repair re-describes the message so the other person can actually hear it.',
    },
    thread: 'Tomorrow: a second pass at the label trap.',
  },
  {
    title: 'Second pass: the label trap',
    hook: 'Yesterday’s check showed the label trap is worth one more pass. It catches almost everyone.',
    idea: 'Every judgement in a sentence can be replaced with something a camera could record.',
    story:
      'Rewrite one real sentence this week. “You’re careless with the schedule” becomes “the last three rotas went out after Thursday.” One is an identity; the other is a problem with a date on it.',
    comparison: 'A label is a verdict with no appeal. A behaviour is a photograph you can both look at.',
    recall: {
      question: 'Which one is a behaviour, not a label?',
      options: ['Unreliable', 'The timesheet was submitted after the Friday cutoff three weeks running', 'Not committed', 'Difficult'],
      answer: 1,
      why: 'It can be seen, counted and fixed — which is exactly what a label cannot be.',
    },
    thread: 'Tomorrow: closing with a commitment, not a feeling.',
  },
  {
    title: 'Close with a commitment',
    hook: '“Let’s touch base soon” is how good conversations quietly die.',
    idea: 'End with one specific commitment, owned by a named person, with a date.',
    story:
      'After a tense conversation about missed deadlines, a team lead wrote three lines in the shared doc: what changes, who does it, when they’ll review. Eight weeks later the problem had not returned. The conversation was not the intervention; the note was.',
    comparison: 'A conversation without a commitment is a New Year’s resolution made in a meeting room.',
    recall: {
      question: 'What should a difficult conversation end with?',
      options: ['A hug', 'One commitment with an owner and a date', 'A summary email to HR', 'A promise to do better'],
      answer: 1,
      why: 'A single owned commitment is the only part that survives the week.',
    },
    thread: 'Tomorrow: a second pass at the opening.',
  },
  {
    title: 'Second pass: the opening',
    hook: 'Most of the team still opens with small talk, then hopes the subject introduces itself.',
    idea: 'Write your first sentence before the meeting. Twelve words, purpose first.',
    story:
      'A shift supervisor started writing her opener on the back of her hand: “Ten minutes on the missed checks, then your ideas.” People stopped bracing. The meeting got shorter.',
    comparison: 'A good opening is a handrail on a staircase: nobody notices it, everybody uses it.',
    recall: {
      question: 'What does a strong opener contain?',
      options: ['A compliment', 'The purpose and the time it will take', 'The other person’s mistake', 'A promise of no consequences'],
      answer: 1,
      why: 'Purpose plus duration tells the brain how much threat to prepare for — usually less than it feared.',
    },
    thread: 'Tomorrow: keeping the change alive after the meeting.',
  },
  {
    title: 'Keep it alive after the meeting',
    hook: 'The conversation went well. Three weeks later, nothing has changed.',
    idea: 'Schedule the follow-up before you need it, and make it small.',
    story:
      'A clinical team lead booked a nine-minute check-in at day fourteen, in the calendar, before leaving the room. Attendance was optional and the agenda was one question: what’s different? It became the most useful nine minutes of the month.',
    comparison: 'A conversation is a seed; the follow-up is the watering. Skip it and you get a very tidy patch of soil.',
    recall: {
      question: 'What makes a follow-up stick?',
      options: ['Making it long', 'Booking it before the conversation ends, with one question', 'Waiting until something goes wrong', 'Sending a survey'],
      answer: 1,
      why: 'Small, scheduled and question-led beats a long review nobody books.',
    },
    thread: 'You’ve finished the arc. This week: have the real conversation.',
  },
]

const ANGLE_TITLES = [
  'Start with the picture',
  'The one idea',
  'What good looks like',
  'The mistake almost everyone makes',
  'The two-minute version',
  'Where it breaks under pressure',
  'A question that changes the room',
  'The habit that keeps it alive',
  'When to break the rule',
  'Teach it to someone else',
]

const ANGLE_BODY: { hook: string; idea: string; story: string; comparison: string; recall: Recall; thread: string }[] = [
  {
    hook: 'Before anyone explains {subject}, ask the room what they already believe about it.',
    idea: 'Start from the picture people already have of {subject}, then correct it.',
    story:
      'A team lead at a logistics firm opened a training session by asking eight people to draw how {subject} worked. Six drawings disagreed with each other. Nobody needed the slides after that — they needed the argument.',
    comparison: 'Teaching without checking the existing picture is painting over wet paint.',
    recall: {
      question: 'Why start by asking what people already believe?',
      options: ['To fill time', 'Because existing beliefs decide what they hear next', 'To find who to blame', 'Because it is polite'],
      answer: 1,
      why: 'New information is interpreted through the model someone already holds.',
    },
    thread: 'Tomorrow: the single idea everything else hangs on.',
  },
  {
    hook: 'If your team remembers one sentence about {subject} next month, which sentence should it be?',
    idea: 'One idea per module, repeated three ways, beats five ideas delivered once.',
    story:
      'A customer success team cut a ninety-minute workshop on {subject} into one idea and three examples. Six weeks later, in a spot check, people could still state the idea. They could not name a single slide.',
    comparison: 'A lesson is a nail: one idea, hit three times, holds. Five ideas is a handful of tacks.',
    recall: {
      question: 'What makes a micro-lesson stick?',
      options: ['Covering everything at once', 'One idea, repeated through examples', 'A long PDF afterwards', 'A test at the end'],
      answer: 1,
      why: 'Repetition in different contexts builds retrieval strength.',
    },
    thread: 'Tomorrow: what it looks like when {subject} goes right.',
  },
  {
    hook: 'Nobody argues with a good example. They argue with a definition.',
    idea: 'Show a concrete success before you explain the principle behind it.',
    story:
      'A support team learning {subject} watched a two-minute call recording where the agent did it badly, then the same call done well. The difference was one sentence. People quoted that sentence for weeks.',
    comparison: 'A principle is a map; an example is the street you actually walk down.',
    recall: {
      question: 'Which comes first for a new idea?',
      options: ['The definition', 'A concrete example', 'The history', 'The exceptions'],
      answer: 1,
      why: 'Examples give the brain something to attach the principle to.',
    },
    thread: 'Tomorrow: the mistake that undoes all of it.',
  },
  {
    hook: 'The fastest way to look competent at {subject} is to know the standard mistake.',
    idea: 'Name the common error out loud, so people can recognise it in themselves without shame.',
    story:
      'A regional manager teaching {subject} listed the four ways it usually fails. Her team laughed in recognition. One of them said afterwards that hearing the mistake described accurately was worth more than the how-to.',
    comparison: 'A warning sign is cheaper than a repair bill.',
    recall: {
      question: 'Why name the common mistake explicitly?',
      options: ['To embarrass people', 'So people can recognise it without feeling singled out', 'To fill the agenda', 'To show expertise'],
      answer: 1,
      why: 'Recognisable failure modes are easier to catch in the moment than abstract principles.',
    },
    thread: 'Tomorrow: the whole thing in two minutes.',
  },
  {
    hook: 'You have two minutes and a lift ride. Explain {subject}.',
    idea: 'If it cannot be said in two minutes, it has not been understood yet.',
    story:
      'A director asked every manager to explain {subject} in a two-minute voice note. The first attempts were terrible. By the fourth, people had found the shape of it — and started using the same three phrases across the company.',
    comparison: 'A two-minute explanation is a litmus test, not a summary.',
    recall: {
      question: 'What does a two-minute explanation test?',
      options: ['Memory speed', 'Whether the idea has actually been understood', 'Presentation skill', 'Confidence'],
      answer: 1,
      why: 'Compression forces the speaker to drop everything that was not load-bearing.',
    },
    thread: 'Tomorrow: what happens when the pressure is real.',
  },
  {
    hook: 'Everything works in a training room. Then the shift starts.',
    idea: 'Practise {subject} inside the situation where it will be used, not beside it.',
    story:
      'A warehouse team rehearsed {subject} at the loading bay during a live handover, with the noise and the clock running. It felt clumsy. It also meant that on the first bad night, nobody had to translate the training into reality.',
    comparison: 'Swimming lessons on a carpet produce confident swimmers who drown.',
    recall: {
      question: 'Where should practice happen?',
      options: ['In a quiet room', 'In conditions close to the real one', 'In a test', 'Online only'],
      answer: 1,
      why: 'Context is part of what gets remembered, not background noise.',
    },
    thread: 'Tomorrow: one question that changes the quality of the conversation.',
  },
  {
    hook: 'The best managers we studied ask one question the rest do not.',
    idea: 'Ask “what did you try?” before “why didn’t it work?” about {subject}.',
    story:
      'In a review of {subject} across four teams, the manager who asked what had already been tried got a full account. The managers who started with why got a defence. Same problem, different first question.',
    comparison: '“Why” asks for a confession. “What did you try” asks for a story.',
    recall: {
      question: 'Which opener produces a fuller account?',
      options: ['Why didn’t it work?', 'What did you try?', 'Who is responsible?', 'Did you read the process?'],
      answer: 1,
      why: 'It assumes effort rather than failure, so people explain instead of defend.',
    },
    thread: 'Tomorrow: the small habit that keeps this alive.',
  },
  {
    hook: 'The habit is not the big gesture. It is the nine-minute check-in nobody cancels.',
    idea: 'Attach {subject} to something that already happens every week.',
    story:
      'A clinical team lead put {subject} on the standing Monday huddle as a single question. No slides, no agenda item, no extra meeting. Twelve weeks later it was the only part of the programme still running.',
    comparison: 'A new habit needs a hook already in the wall. Otherwise it slides off.',
    recall: {
      question: 'How does a new practice survive?',
      options: ['With a launch event', 'By attaching to an existing routine', 'With a reminder email', 'With a champion'],
      answer: 1,
      why: 'Existing routines carry the new behaviour until it has its own momentum.',
    },
    thread: 'Tomorrow: the exception worth making.',
  },
  {
    hook: 'Every rule about {subject} has one situation where it is the wrong rule.',
    idea: 'Name the exception yourself, before someone uses it as an excuse.',
    story:
      'A safety lead ended a module on {subject} with the one case where the shortcut is correct. Nobody abused it. What changed was that people stopped quietly improvising in the grey area, because the grey area had been named.',
    comparison: 'An unspoken exception becomes a loophole. A spoken one becomes judgement.',
    recall: {
      question: 'Why name the exception?',
      options: ['To be balanced', 'Because unnamed exceptions turn into quiet workarounds', 'To seem fair', 'To reduce complaints'],
      answer: 1,
      why: 'Naming the edge case keeps the decision in the open instead of in the corridor.',
    },
    thread: 'Tomorrow: the last step of the arc.',
  },
  {
    hook: 'You only really know {subject} when you have taught it to someone else.',
    idea: 'Close the sequence by asking each person to explain it to one colleague.',
    story:
      'A regional manager finished a month of {subject} with a simple ask: teach one thing to one person this week. The people who did it scored twenty points higher on the follow-up check. The people who did not still remembered the lesson — but only the title.',
    comparison: 'Explaining is the difference between owning a book and having read it.',
    recall: {
      question: 'What is the strongest final exercise?',
      options: ['A multiple-choice test', 'Explaining the idea to a colleague', 'Reading the summary again', 'Watching the video twice'],
      answer: 1,
      why: 'Teaching forces retrieval and exposes the gaps in your own model.',
    },
    thread: 'That is the arc. Pick the one idea you will use this week.',
  },
]

export function generateModules(input: NewCampaign): Module[] {
  const { subject, audience, days, tone } = input
  const angleCount = ANGLE_TITLES.length
  // The recipe orders the angles by subject seed, so two campaigns on different
  // subjects never read as the same template, and one campaign never repeats a
  // title in its opening cycle.
  const order = angleOrder(subject, days, angleCount)
  const seed = seedOf(subject)
  return Array.from({ length: days }, (_, i) => {
    const angle = order[i]
    const round = Math.floor(i / angleCount)
    const body = ANGLE_BODY[angle]
    const title = round === 0 ? ANGLE_TITLES[angle] : `${ANGLE_TITLES[angle]} · pass ${round + 1}`
    const nextTitle = i + 1 >= days ? 'back at work: use it this week' : ANGLE_TITLES[order[i + 1]].toLowerCase()
    const placed = placeAnswer(body.recall.options, body.recall.answer, seed + i * 31)
    return {
      id: uid('mod'),
      day: i + 1,
      title,
      hook: body.hook.replaceAll('{subject}', subject),
      idea: body.idea.replaceAll('{subject}', subject),
      story: withTone(body.story.replaceAll('{subject}', subject).replaceAll('{audience}', audience), tone),
      comparison: body.comparison.replaceAll('{subject}', subject),
      recall: {
        ...body.recall,
        options: placed.options,
        answer: placed.answer,
        question: body.recall.question.replaceAll('{subject}', subject),
      },
      thread: `Tomorrow: ${nextTitle}.`,
      status: 'draft',
    }
  })
}

function curatedModules(tone: Tone, statuses: ModuleStatus[]): Module[] {
  return CURATED.map((m, i) => {
    // Curated copy goes through the same answer-position rotation as generated
    // copy, so a seven-day sequence does not teach "it is always B".
    const placed = placeAnswer(m.recall.options, m.recall.answer, seedOf(m.title))
    return {
      ...m,
      id: uid('mod'),
      day: i + 1,
      recall: { ...m.recall, options: placed.options, answer: placed.answer },
      status: statuses[i] ?? 'draft',
      sentAt: statuses[i] === 'sent' ? ago(6 - i) : undefined,
      adaptive: i === 5 ? { fromDay: 4, reason: '2 of 9 answered the day-4 recall question wrong' } : i === 7 ? { fromDay: 6, reason: '3 of 9 answered the day-6 recall question wrong' } : undefined,
      story: withTone(m.story, tone),
    }
  })
}

const MEMBERS: Omit<Member, 'id'>[] = [
  { name: 'Amara Okafor', role: 'Team lead, Operations', channel: 'whatsapp', baseline: 31, latest: 78, replies: 12 },
  { name: 'Jonas Weber', role: 'Shift supervisor', channel: 'whatsapp', baseline: 38, latest: 71, replies: 9 },
  { name: 'Priya Shah', role: 'Customer success lead', channel: 'teams', baseline: 42, latest: 83, replies: 14 },
  { name: 'Tomás Rivera', role: 'Warehouse lead', channel: 'whatsapp', baseline: 25, latest: 54, replies: 5 },
  { name: 'Lena Fischer', role: 'People partner', channel: 'teams', baseline: 45, latest: 88, replies: 15 },
  { name: 'Marcus Bell', role: 'Quality lead', channel: 'whatsapp', baseline: 29, latest: 62, replies: 7 },
  { name: 'Sofia Rossi', role: 'Regional manager', channel: 'teams', baseline: 36, latest: 75, replies: 11 },
  { name: 'Daniel Kim', role: 'Team lead, Support', channel: 'whatsapp', baseline: 33, latest: 67, replies: 8 },
  { name: 'Hana Yusuf', role: 'Clinical team lead', channel: 'whatsapp', baseline: 40, latest: 81, replies: 13 },
]

function seedLog(members: Member[], campaigns: Campaign[]): AuditEvent[] {
  const out: AuditEvent[] = []
  for (const campaign of campaigns) {
    for (const mod of campaign.modules) {
      if (mod.status !== 'sent' || !mod.sentAt) continue
      const when = new Date(mod.sentAt).getTime()
      for (const m of members) {
        const base = { member: m.name, day: mod.day, channel: campaign.channel }
        out.push({ id: uid('ev'), at: new Date(when).toISOString(), event: 'sent', detail: `${mod.title}`, ...base })
        out.push({ id: uid('ev'), at: new Date(when + 4000).toISOString(), event: 'delivered', detail: `Delivered to ${CHANNEL_LABEL[campaign.channel]}`, ...base })
        if (m.latest !== null) out.push({ id: uid('ev'), at: new Date(when + 96_000).toISOString(), event: 'read', detail: 'Opened the lesson', ...base })
        const idx = members.findIndex((x) => x.id === m.id)
        if (idx < 7) out.push({ id: uid('ev'), at: new Date(when + 132_000).toISOString(), event: 'replied', detail: 'Answered the recall question', ...base })
        if (idx >= 7) out.push({ id: uid('ev'), at: new Date(when + 120_000).toISOString(), event: 'missed', detail: 'No response within 24 hours', ...base })
      }
    }
    if (campaign.review) {
      out.push({ id: uid('ev'), at: campaign.review.at, event: 'approved', member: campaign.review.reviewer, day: 0, channel: campaign.channel, detail: `${campaign.review.role} approved the ${campaign.days}-day curriculum` })
    }
    for (const mod of campaign.modules) {
      if (!mod.adaptive) continue
      out.push({ id: uid('ev'), at: ago(3, 11), event: 'adapted', member: 'Imprint', day: mod.day, channel: campaign.channel, detail: `${mod.adaptive.reason} — reteach module inserted` })
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at))
}

function buildSeed(): Workspace {
  const members: Member[] = MEMBERS.map((m) => ({ ...m, id: uid('mem') }))

  const live = curatedModules('warm', ['sent', 'sent', 'sent', 'sent', 'sent', 'approved', 'approved', 'approved', 'approved'])
  live.forEach((m, i) => {
    if (m.status === 'sent') m.sentAt = ago(5 - i, 8)
  })

  const campaigns: Campaign[] = [
    {
      id: uid('camp'),
      subject: 'Coaching difficult conversations',
      audience: 'Team leads and shift supervisors',
      goal: 'Run honest performance conversations without damaging trust',
      days: live.length,
      channel: 'whatsapp',
      tone: 'warm',
      recipe: recipeMeta('Coaching difficult conversations', live.length),
      createdAt: ago(12, 10),
      owner: 'Maya Andersen',
      baseline: 35,
      checkpoint7: 73,
      checkpoint30: null,
      status: 'live',
      modules: live,
      review: { reviewer: 'Maya Andersen', role: 'Head of Operations', at: ago(11, 15) },
    },
    {
      id: uid('camp'),
      subject: 'Structured interviews for hiring managers',
      audience: 'Hiring managers, 21 people',
      goal: 'Cut the first-90-day failure rate by hiring on evidence',
      days: 21,
      channel: 'teams',
      tone: 'direct',
      recipe: recipeMeta('Structured interviews for hiring managers', 21),
      createdAt: ago(2, 9),
      owner: 'Maya Andersen',
      baseline: 31,
      checkpoint7: null,
      checkpoint30: null,
      status: 'review',
      modules: generateModules({ subject: 'structured interviews', audience: '21 hiring managers', goal: '', days: 21, channel: 'teams', tone: 'direct' }),
      review: null,
    },
    {
      id: uid('camp'),
      subject: 'Safety moments: hand injuries',
      audience: 'Warehouse floor, 34 people',
      goal: 'Zero hand injuries this quarter',
      days: 7,
      channel: 'whatsapp',
      tone: 'direct',
      recipe: recipeMeta('Safety moments: hand injuries', 7),
      createdAt: ago(40, 9),
      owner: 'Maya Andersen',
      baseline: 29,
      checkpoint7: 68,
      checkpoint30: 61,
      status: 'complete',
      modules: generateModules({ subject: 'hand safety on the floor', audience: 'warehouse teams', goal: '', days: 7, channel: 'whatsapp', tone: 'direct' }).map((m) => ({
        ...m,
        status: 'sent' as const,
        sentAt: ago(34 - m.day),
      })),
      review: { reviewer: 'Maya Andersen', role: 'Head of Operations', at: ago(39, 16) },
    },
  ]

  // Deterministic ids: a campaign URL has to survive a reload, a shared link
  // and a second tab. Generated ids would change on every page load.
  const stable = campaigns.map((c, ci) => ({
    ...c,
    id: `camp-${ci + 1}`,
    modules: c.modules.map((m, mi) => ({ ...m, id: `mod-${ci + 1}-${mi + 1}` })),
  }))

  return {
    org: 'Northwind Ops',
    owner: 'Maya Andersen',
    ownerRole: 'Head of Operations',
    members,
    campaigns: stable,
    log: seedLog(members, stable),
  }
}

let seedCache: Workspace | null = null
export function seedWorkspace(): Workspace {
  if (!seedCache) seedCache = buildSeed()
  return seedCache
}

export function resetWorkspace(): Workspace {
  seedCache = buildSeed()
  return seedCache
}

/** One real lesson for the landing page, so marketing and product never drift. */
export function sampleLesson(): Module {
  return seedWorkspace().campaigns[0].modules[2]
}

const KEY = 'workspace-v1'

export function useWorkspace() {
  return useStored<Workspace>(KEY, seedWorkspace())
}

/* --------------------------------------------------------------- mutations */

export function createCampaign(w: Workspace, input: NewCampaign): Workspace {
  const campaign: Campaign = {
    id: uid('camp'),
    subject: input.subject,
    audience: input.audience,
    goal: input.goal,
    days: input.days,
    channel: input.channel,
    tone: input.tone,
    recipe: recipeMeta(input.subject, input.days),
    createdAt: new Date().toISOString(),
    owner: w.owner,
    baseline: 0,
    checkpoint7: null,
    checkpoint30: null,
    status: 'review',
    modules: generateModules(input),
    review: null,
  }
  return {
    ...w,
    campaigns: [campaign, ...w.campaigns],
    log: [{ id: uid('ev'), at: campaign.createdAt, event: 'adapted', member: w.owner, day: 0, channel: input.channel, detail: `Generated ${input.days} draft modules for “${input.subject}”` }, ...w.log],
  }
}

export function updateModule(w: Workspace, campaignId: string, moduleId: string, patch: Partial<Module>): Workspace {
  return {
    ...w,
    campaigns: w.campaigns.map((c) =>
      c.id !== campaignId ? c : { ...c, modules: c.modules.map((m) => (m.id === moduleId ? { ...m, ...patch } : m)) },
    ),
  }
}

export function toggleApproval(w: Workspace, campaignId: string, moduleId: string): Workspace {
  const campaign = w.campaigns.find((c) => c.id === campaignId)
  const mod = campaign?.modules.find((m) => m.id === moduleId)
  if (!campaign || !mod || mod.status === 'sent') return w
  const approving = mod.status === 'draft'
  return {
    ...w,
    campaigns: w.campaigns.map((c) => {
      if (c.id !== campaignId) return c
      return {
        ...c,
        modules: c.modules.map((m) => (m.id !== moduleId || m.status === 'sent' ? m : { ...m, status: approving ? 'approved' : 'draft' })),
      }
    }),
    log: [
      {
        id: uid('ev'),
        at: new Date().toISOString(),
        event: 'approved',
        member: w.owner,
        day: mod.day,
        channel: campaign.channel,
        detail: `${approving ? 'Approved' : 'Withdrew approval for'} “${mod.title}”`,
      },
      ...w.log,
    ],
  }
}

export function approveAll(w: Workspace, campaignId: string): Workspace {
  const campaign = w.campaigns.find((c) => c.id === campaignId)
  const drafts = campaign?.modules.filter((m) => m.status === 'draft').length ?? 0
  if (!campaign || drafts === 0) return w
  return {
    ...w,
    campaigns: w.campaigns.map((c) => (c.id !== campaignId ? c : { ...c, modules: c.modules.map((m) => (m.status === 'draft' ? { ...m, status: 'approved' } : m)) })),
    log: [
      {
        id: uid('ev'),
        at: new Date().toISOString(),
        event: 'approved',
        member: w.owner,
        day: 0,
        channel: campaign.channel,
        detail: `Bulk approved ${drafts} modules in “${campaign.subject}”`,
      },
      ...w.log,
    ],
  }
}

export function signOff(w: Workspace, campaignId: string, reviewer: string, role: string): Workspace {
  const at = new Date().toISOString()
  const campaign = w.campaigns.find((c) => c.id === campaignId)
  return {
    ...w,
    campaigns: w.campaigns.map((c) => (c.id !== campaignId ? c : { ...c, review: { reviewer, role, at } })),
    log: [
      {
        id: uid('ev'),
        at,
        event: 'approved',
        member: reviewer,
        day: 0,
        channel: campaign?.channel ?? 'whatsapp',
        detail: `${role} signed off the curriculum${campaign?.review ? ' (revision)' : ''}`,
      },
      ...w.log,
    ],
  }
}

export function setTone(w: Workspace, campaignId: string, tone: Tone): Workspace {
  return {
    ...w,
    campaigns: w.campaigns.map((c) => {
      if (c.id !== campaignId) return c
      const regenerated = generateModules({ subject: c.subject, audience: c.audience, goal: c.goal, days: c.days, channel: c.channel, tone })
      // Only drafts are rewritten. Anything approved or sent is a promise to a
      // reviewer, so a voice change must not quietly replace it.
      const modules = c.modules.map((m, i) => {
        if (m.status !== 'draft') return m
        const fresh = regenerated[i]
        return fresh ? { ...fresh, id: m.id, day: m.day, status: 'draft' as const } : m
      })
      return { ...c, tone, modules }
    }),
  }
}

function insertAfter(modules: Module[], index: number, mod: Module): Module[] {
  return [...modules.slice(0, index + 1), mod, ...modules.slice(index + 1)].map((m, i) => ({ ...m, day: i + 1 }))
}

/** A reply moves that person's recall, so the report reflects the answer. */
function withReply(members: Member[], name: string, correct: boolean): Member[] {
  return members.map((m) => {
    if (m.name !== name) return m
    const latest =
      m.latest === null
        ? Math.min(100, Math.max(m.baseline, correct ? 55 : m.baseline))
        : Math.min(100, Math.max(0, m.latest + (correct ? 4 : -5)))
    return { ...m, replies: m.replies + 1, latest }
  })
}

export function recordRecall(w: Workspace, campaignId: string, moduleId: string, correct: boolean, learner?: string): Workspace {
  const at = new Date().toISOString()
  const campaign = w.campaigns.find((c) => c.id === campaignId)
  const mod = campaign?.modules.find((m) => m.id === moduleId)
  if (!campaign || !mod) return w
  const who = learner ?? w.members[0]?.name ?? 'A learner'
  const events: AuditEvent[] = [
    {
      id: uid('ev'),
      at,
      event: 'answered',
      member: who,
      day: mod.day,
      channel: campaign.channel,
      detail: correct ? 'Recall check: correct' : 'Recall check: incorrect — reteach queued',
    },
  ]

  if (correct) return { ...w, members: withReply(w.members, who, true), log: [...events, ...w.log] }

  const reteach: Module = {
    id: uid('mod'),
    day: mod.day + 1,
    title: `Second pass: ${mod.title.toLowerCase()}`,
    hook: 'The recall check says this one is worth a second pass. Two minutes, different angle.',
    idea: mod.idea,
    story: `Here is the same idea again, in a different room. ${mod.story.split('. ')[0]}. That is the whole point: the idea survives a change of scene.`,
    comparison: mod.comparison,
    recall: {
      question: `In one line, what was the point of “${mod.title}”?`,
      options: [mod.comparison, 'That it is mostly a matter of paperwork', 'That it only works with senior people', 'That it should be handled by HR'],
      answer: 0,
      why: 'If you can restate the idea in your own words, the reteach has done its job.',
    },
    thread: 'Tomorrow: back on sequence.',
    status: 'approved',
    adaptive: { fromDay: mod.day, reason: 'A learner answered the recall question wrong' },
  }

  return {
    ...w,
    members: withReply(w.members, who, false),
    campaigns: w.campaigns.map((c) =>
      c.id !== campaignId ? c : { ...c, days: c.days + 1, modules: insertAfter(c.modules, c.modules.findIndex((m) => m.id === moduleId), reteach) },
    ),
    log: [{ ...events[0], detail: `Reteach inserted after day ${mod.day} — “${reteach.title}”` }, ...w.log],
  }
}

export function sendNext(w: Workspace, campaignId: string): Workspace {
  const campaign = w.campaigns.find((c) => c.id === campaignId)
  if (!campaign) return w
  // The gate is real: no curriculum sign-off, no delivery. Approving modules on
  // their own is a draft state, not permission to message the team.
  if (!campaign.review) return w
  const mod = campaign.modules.find((m) => m.status === 'approved')
  if (!mod) return w
  const at = new Date().toISOString()
  const events: AuditEvent[] = w.members.flatMap((m) => [
    { id: uid('ev'), at, event: 'sent' as const, member: m.name, day: mod.day, channel: campaign.channel, detail: mod.title },
    { id: uid('ev'), at: new Date(Date.now() + 3000).toISOString(), event: 'delivered' as const, member: m.name, day: mod.day, channel: campaign.channel, detail: `Delivered to ${CHANNEL_LABEL[campaign.channel]}` },
  ])
  return {
    ...w,
    campaigns: w.campaigns.map((c) =>
      c.id !== campaignId
        ? c
        : {
            ...c,
            status: c.modules.every((m) => m.status === 'sent') ? 'complete' : 'live',
            modules: c.modules.map((m) => (m.id === mod.id ? { ...m, status: 'sent', sentAt: at } : m)),
          },
    ),
    log: [...events, ...w.log],
  }
}

export function addMember(w: Workspace, input: { name: string; role: string; channel: Channel }): Workspace {
  return {
    ...w,
    members: [...w.members, { id: uid('mem'), baseline: 0, latest: null, replies: 0, ...input }],
  }
}

export function removeMember(w: Workspace, id: string): Workspace {
  return { ...w, members: w.members.filter((m) => m.id !== id) }
}

/* ---------------------------------------------------------------- metrics */

export type Metrics = {
  members: number
  active: number
  baseline: number
  latest: number
  lift: number
  sent: number
  total: number
  completion: number
  disengaged: number
  replies: number
}

export function metrics(w: Workspace): Metrics {
  const active = w.campaigns.filter((c) => c.status === 'live').length
  const withScores = w.members.filter((m) => m.latest !== null)
  const baseline = withScores.length ? withScores.reduce((n, m) => n + m.baseline, 0) / withScores.length : 0
  const latest = withScores.length ? withScores.reduce((n, m) => n + (m.latest ?? 0), 0) / withScores.length : 0
  const modules = w.campaigns.flatMap((c) => c.modules)
  const sent = modules.filter((m) => m.status === 'sent').length
  const total = modules.length
  const disengaged = w.members.filter((m) => (m.latest ?? 0) < 60 || m.replies <= 5).length
  return {
    members: w.members.length,
    active,
    baseline,
    latest,
    lift: baseline ? ((latest - baseline) / baseline) * 100 : 0,
    sent,
    total,
    completion: total ? (sent / total) * 100 : 0,
    disengaged,
    replies: w.members.reduce((n, m) => n + m.replies, 0),
  }
}

export type RoiInputs = { sessions: number; minutes: number; hourly: number; seatPrice: number }

export const ROI_DEFAULTS: RoiInputs = { sessions: 4, minutes: 12, hourly: 48, seatPrice: 6 }

export function roi(w: Workspace, i: RoiInputs) {
  const members = w.members.length
  const hoursSavedPerMonth = (members * i.sessions * i.minutes) / 60
  const annualHours = hoursSavedPerMonth * 12
  const value = annualHours * i.hourly
  const cost = members * i.seatPrice * 12
  return {
    members,
    hoursSavedPerMonth,
    annualHours,
    value,
    cost,
    multiple: cost ? value / cost : 0,
  }
}

export function currency(n: number) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

/* ------------------------------------------------------------- audit + CSV */

export function toCsv(rows: (string | number | null)[][]): string {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = cell === null ? '' : String(cell)
          return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
        })
        .join(','),
    )
    .join('\n')
}

export function downloadCsv(filename: string, rows: (string | number | null)[][]) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function auditRows(w: Workspace) {
  return [
    ['timestamp', 'event', 'person', 'day', 'channel', 'detail'],
    ...w.log.map((e) => [e.at, e.event, e.member, e.day || '', e.channel, e.detail] as (string | number)[]),
  ]
}

export function reportRows(w: Workspace) {
  return [
    ['name', 'role', 'channel', 'baseline %', 'latest %', 'replies'],
    ...w.members.map((m) => [m.name, m.role, m.channel, m.baseline, m.latest ?? '', m.replies] as (string | number)[]),
  ]
}

/* --------------------------------------------------------------- channels */

export const STATUS_LABEL: Record<ModuleStatus, string> = { draft: 'Draft', approved: 'Approved', sent: 'Sent' }
export const TONE_LABEL: Record<Tone, string> = { direct: 'Direct', warm: 'Warm', playful: 'Playful' }
