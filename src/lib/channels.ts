/*
  Channels are data, not branches.

  The product rule (from the NUDGE pilot draft, and true anyway): a module is
  written and stored once, in a neutral shape, and a delivery adapter translates
  it for whatever surface the learner already uses. Adding a channel must never
  touch the generator, the review gate or the report.

  Nothing here sends anything. Each spec declares the vendor, the environment
  variables and the ingress route a real adapter needs, so wiring one later is
  configuration plus one file implementing `DeliveryAdapter` — not a rewrite.
  `status: 'modelled'` means the UI shows the channel and its state honestly;
  `status: 'connected'` is reserved for a channel with a live provider.
*/

export type ChannelId = 'whatsapp' | 'teams' | 'google_chat' | 'slack' | 'sms' | 'email' | 'webhook'

/** The product's word for a delivery channel. */
export type Channel = ChannelId

export type ChannelSpec = {
  id: ChannelId
  label: string
  /** Two letters for the avatar. */
  initials: string
  kind: 'messaging' | 'email' | 'api'
  status: 'modelled' | 'connected'
  note: string
  adapter: {
    vendor: string
    env: string[]
    ingress: string
  }
  theme: { surface: string; accent: string }
  limits: { chars: number; buttons: number }
  supports: { buttons: boolean; threads: boolean; readReceipts: boolean; richText: boolean }
}

export const CHANNELS: ChannelSpec[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    initials: 'W',
    kind: 'messaging',
    status: 'modelled',
    note: 'Highest completion in the pilot draft. Needs an approved Meta business and message templates.',
    adapter: { vendor: 'Meta WhatsApp Cloud API (or a BSP such as 360dialog)', env: ['WHATSAPP_TOKEN', 'WHATSAPP_PHONE_ID', 'WHATSAPP_VERIFY_TOKEN'], ingress: 'POST /api/inbound/whatsapp' },
    theme: { surface: '#efeae2', accent: '#128c7e' },
    limits: { chars: 1024, buttons: 3 },
    supports: { buttons: true, threads: false, readReceipts: true, richText: false },
  },
  {
    id: 'teams',
    label: 'Microsoft Teams',
    initials: 'T',
    kind: 'messaging',
    status: 'modelled',
    note: 'Right answer where IT blocks consumer messaging. Needs an Azure bot registration and tenant consent.',
    adapter: { vendor: 'Microsoft Graph / Azure Bot Service', env: ['TEAMS_APP_ID', 'TEAMS_APP_SECRET', 'TEAMS_TENANT_ID'], ingress: 'POST /api/inbound/teams' },
    theme: { surface: '#f1f0fb', accent: '#4b53bc' },
    limits: { chars: 28000, buttons: 6 },
    supports: { buttons: true, threads: true, readReceipts: false, richText: true },
  },
  {
    id: 'google_chat',
    label: 'Google Chat',
    initials: 'G',
    kind: 'messaging',
    status: 'modelled',
    note: 'For Google Workspace customers: schools, SMEs, agencies. One bot, spaces per team.',
    adapter: { vendor: 'Google Chat API (service account)', env: ['GOOGLE_CHAT_KEY', 'GOOGLE_CHAT_ISSUER'], ingress: 'POST /api/inbound/google-chat' },
    theme: { surface: '#f2f4f8', accent: '#1a73e8' },
    limits: { chars: 4096, buttons: 5 },
    supports: { buttons: true, threads: true, readReceipts: false, richText: true },
  },
  {
    id: 'slack',
    label: 'Slack',
    initials: 'S',
    kind: 'messaging',
    status: 'modelled',
    note: 'The default for tech teams. Block Kit gives the recall question real buttons.',
    adapter: { vendor: 'Slack Web API + Events', env: ['SLACK_BOT_TOKEN', 'SLACK_SIGNING_SECRET'], ingress: 'POST /api/inbound/slack' },
    theme: { surface: '#f8f4f9', accent: '#611f69' },
    limits: { chars: 3000, buttons: 5 },
    supports: { buttons: true, threads: true, readReceipts: false, richText: true },
  },
  {
    id: 'sms',
    label: 'SMS',
    initials: 'M',
    kind: 'messaging',
    status: 'modelled',
    note: 'The fallback that always works: shift workers, no smartphone, no data plan.',
    adapter: { vendor: 'Twilio Programmable Messaging', env: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM'], ingress: 'POST /api/inbound/sms' },
    theme: { surface: '#f4f4f2', accent: '#3b3b3b' },
    limits: { chars: 320, buttons: 0 },
    supports: { buttons: false, threads: false, readReceipts: false, richText: false },
  },
  {
    id: 'email',
    label: 'Email',
    initials: 'E',
    kind: 'email',
    status: 'modelled',
    note: 'Beta fallback while a messaging provider is pending approval. Also the weekly digest carrier.',
    adapter: { vendor: 'Resend', env: ['RESEND_API_KEY', 'MAIL_FROM'], ingress: 'POST /api/inbound/email' },
    theme: { surface: '#f6f4ee', accent: '#3538b8' },
    limits: { chars: 20000, buttons: 4 },
    supports: { buttons: true, threads: false, readReceipts: false, richText: true },
  },
  {
    id: 'webhook',
    label: 'Custom API / webhook',
    initials: '↗',
    kind: 'api',
    status: 'modelled',
    note: 'The escape hatch: POST the neutral payload to any endpoint, or let an LMS pull it. Nothing in the product depends on a vendor.',
    adapter: { vendor: 'Your endpoint', env: ['DELIVERY_WEBHOOK_URL', 'DELIVERY_WEBHOOK_SECRET'], ingress: 'POST /api/inbound/webhook' },
    theme: { surface: '#f5f3ee', accent: '#16171b' },
    limits: { chars: 20000, buttons: 8 },
    supports: { buttons: true, threads: true, readReceipts: false, richText: true },
  },
]

export const CHANNEL_IDS: ChannelId[] = CHANNELS.map((c) => c.id)

export const CHANNEL_LABEL = Object.fromEntries(CHANNELS.map((c) => [c.id, c.label])) as Record<ChannelId, string>

export function channelSpec(id: ChannelId): ChannelSpec {
  return CHANNELS.find((c) => c.id === id) ?? CHANNELS[0]
}

/*
  The adapter contract a real provider implements. Kept here, not in a build
  folder, so the shape of the integration is visible before it exists.
*/
export type OutboundMessage = {
  campaignId: string
  moduleId: string
  day: number
  title: string
  body: string
  question: string
  options: string[]
  lessonUrl: string
  learnerToken: string
}

export type DeliveryReceipt = {
  channel: ChannelId
  ok: boolean
  providerId?: string
  at: string
  error?: string
}

export type InboundAnswer = {
  channel: ChannelId
  learnerToken: string
  moduleId: string
  choice: number | null
  text?: string
  receivedAt: string
}

export type DeliveryAdapter = {
  id: ChannelId
  send(message: OutboundMessage): Promise<DeliveryReceipt>
  verify?(request: Request): Promise<boolean>
  parseInbound?(request: Request): Promise<InboundAnswer | null>
}

/** The neutral lesson body, before any channel formatting. */
export function outboundText(m: { title: string; idea: string; thread: string; recall: { question: string; options: string[] } }): string {
  return [m.title, '', m.idea, '', m.recall.question, ...m.recall.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`), '', m.thread].join('\n')
}
