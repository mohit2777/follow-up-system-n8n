# PRD 03 - Integrations and System Architecture

## Purpose

This document defines the integration architecture for the app.

The app should connect to:

- Database providers like Supabase.
- WhatsApp APIs like Meta Cloud API, YCloud, 360dialog, Gupshup, or other BSPs.
- Voice AI providers like Bolna.ai, Vapi, Retell, Bland, or Twilio-based systems.
- LLM providers like OpenAI, Anthropic, Google, Groq, or others.
- Calendar and CRM systems.
- n8n workflows.

## Architecture Principle

Use provider adapters.

The core app should not be hardcoded to one WhatsApp provider, one voice provider, or one LLM.

Instead:

- Core app owns lead logic.
- Adapter handles provider-specific API details.
- Events normalize all inbound and outbound activity.

## Recommended High-Level Flow

1. Provider webhook receives event.
2. Webhook is verified.
3. Event is normalized.
4. Lead is found or created.
5. Event is stored.
6. AI or workflow decision is made.
7. Outbound action is queued.
8. Provider adapter sends message, media, call, or notification.
9. Result is stored.
10. Dashboard updates.

## Event Normalization

Every integration should map raw provider payloads into internal events.

Example:

```json
{
  "event_type": "message.inbound.received",
  "provider": "meta_whatsapp",
  "tenant_id": "tenant_123",
  "lead_phone": "+919876543210",
  "channel": "whatsapp",
  "message_type": "text",
  "body": "I want 2 BHK in Wakad",
  "provider_message_id": "wamid.xxx",
  "received_at": "2026-06-25T10:00:00Z"
}
```

## WhatsApp Integration

## Provider Options

- Meta Cloud API.
- YCloud.
- 360dialog.
- Gupshup.
- Interakt.
- Twilio WhatsApp.
- WATI or other BSPs.

## WhatsApp Requirements

The app must support:

- Inbound message webhooks.
- Outbound session messages.
- Template messages.
- Message status webhooks.
- Media sending.
- Opt-out detection.
- Template variables.
- Phone number mapping.
- Multi-tenant WhatsApp accounts.

## 24-Hour Customer Service Window

When a WhatsApp user messages or calls the business, a 24-hour customer service window opens.

Inside the window:

- Send normal service messages.
- AI can reply freely within policy.

Outside the window:

- Send approved template messages only.

Reference: https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages

## WhatsApp Template Management

The app should include:

- Template library.
- Template category.
- Variables.
- Approval status.
- Provider ID.
- Language.
- Use case.
- Last used date.
- Performance.

Template categories may include:

- Marketing.
- Utility.
- Authentication.

Reference: https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview

## WhatsApp Webhooks

Meta webhooks can notify systems about incoming messages, outgoing statuses, and other account events.

Reference: https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview/

Webhook handling must include:

- Signature verification where provider supports it.
- Idempotency by provider event ID.
- Fast acknowledgement.
- Async processing.
- Retry-safe storage.
- Dead-letter queue for failed payloads.

## YCloud Integration

YCloud can be supported as a WhatsApp provider adapter.

Needed features:

- Inbound message webhooks.
- Template sends.
- Media sends.
- Message status callbacks.
- WhatsApp phone mapping.

Reference: https://docs.ycloud.com/reference/whatsapp-inbound-message-webhook-examples

## Voice AI Integration

## Provider Options

- Bolna.ai.
- Vapi.
- Retell.
- Bland.
- Twilio Voice with custom LLM.
- Exotel-based integrations.

## Voice Requirements

The app must support:

- Outbound call trigger.
- Inbound call handling if enabled.
- Call status updates.
- Transcript ingestion.
- Call summary ingestion.
- Structured extraction.
- Call recording link.
- Human transfer or escalation.
- Retry and no-answer logic.

## Vapi

Vapi supports voice agents that can make and receive calls, integrate with systems, and handle workflows like appointment scheduling.

Reference: https://docs.vapi.ai/quickstart/introduction

Vapi server URLs can send status updates, transcript updates, function calls, assistant requests, end-of-call reports, and hang notifications.

Reference: https://docs.vapi.ai/server-url

## Bolna.ai

Bolna supports outbound voice AI calls using default numbers, dedicated numbers, or connected telephony providers.

Reference: https://www.bolna.ai/docs/making-outgoing-calls

Bolna webhooks can send real-time call status updates and call execution data to the app.

Reference: https://www.bolna.ai/docs/polling-call-status-webhooks

## LLM Provider Integration

## Provider Options

- OpenAI.
- Anthropic.
- Google Gemini.
- Groq.
- Azure OpenAI.
- Local or private models.

## LLM Requirements

The app must support:

- Provider selection per tenant.
- Model selection per agent.
- API key storage.
- Prompt versioning.
- Tool/function calling.
- Structured outputs.
- Retry logic.
- Rate limit handling.
- Cost tracking.
- Safety fallback.

## Tool Calling

Use tool calling to connect models to external actions:

- Search catalog.
- Send media.
- Book appointment.
- Update lead.
- Create follow-up.
- Escalate human.

Reference: https://developers.openai.com/api/docs/guides/function-calling

## Structured Outputs

Use structured outputs for:

- Intent classification.
- Lead extraction.
- Score update.
- Status selection.
- Next best action.
- Escalation decision.

Reference: https://developers.openai.com/api/docs/guides/structured-outputs

## Supabase Integration

Supabase can serve as:

- Postgres database.
- Auth provider.
- Storage.
- Realtime updates.
- Edge functions.

## Supabase Best Practices

Enable Row Level Security on exposed schemas.

Supabase docs state that RLS must always be enabled on tables stored in an exposed schema.

Reference: https://supabase.com/docs/guides/database/postgres/row-level-security

For realtime dashboard updates:

- Use Broadcast for scalability and security where possible.
- Use Postgres Changes for simpler early versions.

Reference: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes

## Calendar Integration

Support:

- Google Calendar.
- Outlook Calendar.
- Calendly.
- Internal slot table.

Booking logic:

- Check availability.
- Hold slot.
- Confirm slot.
- Notify staff.
- Send confirmation.
- Reschedule or cancel.

## CRM Integration

Support export and sync to:

- HubSpot.
- Zoho.
- Salesforce.
- Pipedrive.
- Google Sheets.
- Custom webhook.

CRM sync should be event-based.

Do not treat CRM as the only system of record unless configured.

## n8n Integration

n8n can orchestrate workflows.

Use n8n for:

- Webhook intake.
- Follow-up scheduling.
- Provider calls.
- Error routing.
- Human notifications.
- CRM sync.
- Call trigger workflows.

n8n supports error workflows using the Error Trigger.

Reference: https://docs.n8n.io/flow-logic/error-handling/

## Missing But Important Integrations

The product should also consider:

- Email provider.
- SMS provider.
- Payment links.
- File storage.
- Analytics.
- Ad source tracking.
- Web form builder.
- Website chat widget.
- Human inbox.
- Team notifications via Slack or Teams.
- Consent and unsubscribe registry.

## Integration Health

Dashboard should show:

- WhatsApp connection status.
- Voice provider status.
- LLM provider status.
- Supabase status.
- Webhook last received.
- Failed events.
- Retry queue.
- API usage and cost.

