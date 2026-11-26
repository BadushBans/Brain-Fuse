# Delivery channels and the adapter contract

Code: `src/lib/channels.ts` · catalogue: `GET /api/channels` · UI: composer, campaign detail, `/app/atlas`

---

## 1. The architectural rule

> A module is written and stored once, in a neutral shape. A delivery adapter translates it for
> one channel. Nothing in generation, review, the gate or the report knows a vendor's name.

This is the protection against the most likely existential event: a provider changing its rules or
price. If Meta changes the WhatsApp API tomorrow, one adapter changes — not the product.

## 2. Catalogue (honest status)

| Channel | Kind | Status | Adapter needs | Ingress |
|---|---|---|---|---|
| WhatsApp | messaging | **modelled** | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_VERIFY_TOKEN` — Meta business + approved templates | `POST /api/inbound/whatsapp` |
| Microsoft Teams | messaging | **modelled** | `TEAMS_APP_ID`, `TEAMS_APP_SECRET`, `TEAMS_TENANT_ID` — Azure bot, tenant consent | `POST /api/inbound/teams` |
| Google Chat | messaging | **modelled** | `GOOGLE_CHAT_KEY`, `GOOGLE_CHAT_ISSUER` — service account | `POST /api/inbound/google-chat` |
| Slack | messaging | **modelled** | `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET` — app + Events | `POST /api/inbound/slack` |
| SMS | messaging | **modelled** | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | `POST /api/inbound/sms` |
| Email | email | **modelled** | `RESEND_API_KEY`, `MAIL_FROM` | `POST /api/inbound/email` |
| Custom API / webhook | api | **modelled** | `DELIVERY_WEBHOOK_URL`, `DELIVERY_WEBHOOK_SECRET` | `POST /api/inbound/webhook` |

`/api/channels` computes status from the environment: a channel reads `connected` only when every
variable it needs is present. There is no way for the UI to claim a channel it cannot use.

## 3. The contract

```ts
type OutboundMessage = {
  campaignId; moduleId; day; title; body; question; options; lessonUrl; learnerToken
}
type DeliveryReceipt = { channel; ok; providerId?; at; error? }
type InboundAnswer  = { channel; learnerToken; moduleId; choice; text?; receivedAt }

type DeliveryAdapter = {
  id: ChannelId
  send(message: OutboundMessage): Promise<DeliveryReceipt>
  verify?(request: Request): Promise<boolean>
  parseInbound?(request: Request): Promise<InboundAnswer | null>
}
```

Non-negotiables for any adapter:

1. **Idempotent send.** The same `(campaignId, moduleId, learnerToken)` must never deliver twice.
2. **Receipts or silence, never optimism.** No `delivered` event without a provider identifier;
   failures are stored as failures and shown in the audit trail.
3. **Verify ingress.** Signature or secret check before parsing; unverified requests get 401.
4. **Tokens, not phone numbers.** Learners are addressed by a signed, expiring token; the app
   stores no raw numbers.
5. **Formatting is the adapter's job.** Truncation, button limits and rich text are per channel
   (`limits`, `supports` in the spec). The generator never emits channel-specific text.
6. **Opt-out is instant.** One inbound stop removes the learner from all future sends and is
   logged.

## 4. Wiring one for real (the smallest honest first step)

**Email, because it needs no business verification.** Add `src/lib/adapters/email.ts`
implementing `DeliveryAdapter`, mount `POST /api/deliver` in `src/worker/index.ts`, set
`RESEND_API_KEY` and `MAIL_FROM`, then change nothing else: the campaign already carries
`channel: 'email'`, and the report already reads delivery events. Second: WhatsApp templates
(sandbox first, one approved template, one real handset).

## 5. Noticing a modelled channel in the product

Deliberately loud, never hidden: the composer shows the channel's requirement note, the lesson
preview renders that channel's real chrome, the audit detail names the channel, and `/app/atlas`
lists every adapter with `modelled` and the exact variables missing. The Observer also raises a
`note` finding for each campaign on an unwired channel.
