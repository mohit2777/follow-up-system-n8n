# Bolna Production Setup For n8n Lead System

This is the single production setup document for Bolna.ai in this lead system.

Use it with these n8n workflows:

- `09_internal_bolna_call_trigger.json` - queues outbound Bolna calls.
- `10_bolna_call_result_webhook.json` - receives Bolna execution webhooks.
- `14_bolna_tool_catalog_search.json` - live catalog/project search during calls.
- `15_bolna_tool_book_site_visit.json` - live site visit or appointment booking during calls.
- `16_bolna_tool_handoff_transfer.json` - transfer pre-webhook, escalation, and AI pause.

Official Bolna docs referenced:

- Make Call API: `https://www.bolna.ai/docs/api-reference/calls/make.md`
- Dynamic variables: `https://www.bolna.ai/docs/using-context.md`
- Analytics Tab: `https://www.bolna.ai/docs/agent-setup/analytics-tab.md`
- Webhooks: `https://www.bolna.ai/docs/polling-call-status-webhooks.md`
- Custom Functions: `https://www.bolna.ai/docs/tool-calling/custom-function-calls.md`
- Transfer Calls: `https://www.bolna.ai/docs/tool-calling/transfer-calls.md`
- Prompting Guide: `https://www.bolna.ai/docs/prompting-guide.md`

## 1. Production Goal

Bolna is the voice recovery and conversion layer.

It should call leads who:

- submitted a form but did not reply on WhatsApp
- replied on WhatsApp but did not book
- have high intent but stalled
- need a callback or human transfer

The voice AI must use the same lead summary as WhatsApp AI. It must not invent project data, booking confirmations, medical advice, legal advice, pricing, discounts, or inventory.

## 2. n8n Prerequisites

Before creating the Bolna agent:

1. Run `supabase/schema.sql` in Supabase.
2. Import or push all 16 workflows.
3. Attach Supabase credentials to every native Supabase node.
4. Fill `Set Config` in these workflows:

| Workflow | Required Set Config values |
| --- | --- |
| `Voice: Queue Bolna Outbound Call` | `BOLNA_API_KEY`, `BOLNA_AGENT_ID`, `BOLNA_API_BASE_URL`, `BOLNA_OUTBOUND_CALL_PATH`, `BOLNA_FROM_PHONE_NUMBER`, `BOLNA_DEFAULT_TIMEZONE` |
| `Voice Tool: Search Catalog For Call` | `BOLNA_TOOL_TOKEN`, `N8N_PUBLIC_BASE_URL`, `DEFAULT_CATALOG_LIMIT` |
| `Voice Tool: Book Site Visit From Call` | `BOLNA_TOOL_TOKEN`, `N8N_PUBLIC_BASE_URL`, `INTERNAL_WORKFLOW_TOKEN` |
| `Voice Tool: Log Transfer And Escalate` | `BOLNA_TOOL_TOKEN`, `HUMAN_ALERT_WEBHOOK_URL`, `N8N_PUBLIC_BASE_URL` |
| `Memory: Update Lead Summary` | `INTERNAL_WORKFLOW_TOKEN` |

Use real values only inside hosted n8n. Do not write API keys or tokens to repo files.

## 3. Bolna Agent Naming

Create one Bolna agent per business or major industry type.

Recommended names:

```text
Lead Recovery - Real Estate - Tenant Name - v1
Lead Recovery - Clinic - Tenant Name - v1
Lead Recovery - Med Spa - Tenant Name - v1
Lead Recovery - Gym - Tenant Name - v1
```

Clone the agent for major changes. Do not edit the only production agent during business hours.

## 4. Agent Tab

### Agent Name

Use a human-friendly advisor name:

```text
Priya
```

### Welcome Message

Real estate:

```text
Hi {customer_name}, this is Priya from the property advisory team. You had enquired with us, so I am calling to quickly help with the right options and a site visit.
```

Clinic, dental, med spa, gym:

```text
Hi {customer_name}, this is Priya from the advisory team. You had enquired with us, so I am calling to quickly help with the right appointment.
```

Fallback when answer rates are low:

```text
Hi {customer_name}, this is Priya. You recently enquired with us, so I am calling for a quick 30-second confirmation.
```

### Main Prompt

Paste the correct industry prompt from:

```text
n8n_workflows/bolna_voice_agent_prompts.md
```

Required prompt rules:

- Speak in no more than 2 short sentences at a time.
- Ask one question at a time.
- Use `{lead_summary}` and `{next_best_action}` before asking basic questions.
- Call `search_available_projects` before suggesting specific projects/services.
- Call `book_site_visit` before saying a visit/appointment is booked.
- Use Transfer Call for human requests, negotiation, complaints, legal/medical/financial complexity, or low confidence.

### Language Behavior

Add this to the prompt if multilingual leads are expected:

```text
Respond in the language the lead is currently using. If the lead uses Hindi, switch to Hindi. If the lead mixes Hindi and English, use natural Hinglish. If unsure, continue in English. Do not announce that you are switching languages.
```

### Hangup Prompt

Enable prompt-based hangup and paste:

```text
End the call only when one of these conditions is met:

1. The lead has clearly confirmed a visit, appointment, callback, or next step, and you have repeated the next step once.
2. The lead clearly says not interested, wrong number, stop, remove me, or do not call again.
3. The lead asks for a human callback and you have acknowledged that a consultant or team member will follow up.
4. The lead says goodbye, thank you, okay, or similar after your closing line.
5. The call reaches a natural end after you have asked the main next-step question and the lead has no further questions.

Do not hang up immediately after asking a question.
The final spoken message should be short and polite.
```

## 5. LLM Tab

Recommended starting settings:

| Setting | Value |
| --- | --- |
| Model | GPT-4.1 mini, or comparable low-latency model |
| Temperature | `0.3` for clinics/finance/legal-sensitive flows, `0.4` for real estate, max `0.5` |
| Tokens Generated | `300-500` |

Rules:

- Lower temperature if the agent invents details.
- Lower token limit if the agent talks too much.
- Do not put full catalog inventory in the prompt. Catalog comes from Supabase through the tool.

## 6. Audio Tab

### Languages

Start with only languages the team can support after the call.

India default:

```text
English primary
Hindi secondary
Local language only when the business supports it
```

### Speech To Text

Start with:

| Scenario | Recommended STT |
| --- | --- |
| English | Deepgram or Azure |
| Hindi/Hinglish | Sarvam or Deepgram, based on test calls |
| Regional Indian language | Sarvam first, then compare alternatives |

Keyword boosts:

```text
Wakad:100
Hinjewadi:100
Baner:100
ProjectName:100
Invisalign:100
Hydrafacial:100
```

Only add words that STT mishears. Review transcripts weekly.

### Text To Speech

Recommended:

| Setting | Starting value |
| --- | --- |
| Voice provider | ElevenLabs, Sarvam, Cartesia, or Azure based on language and latency |
| Buffer Size | `150-250` |
| Speed Rate | `1.0` |
| Similarity Boost | `0.60-0.75` |
| Stability | `0.65-0.80` |
| Style Exaggeration | `0` |

Choose a calm, clear, mature voice. Avoid overly excited sales voices.

## 7. Engine Tab

Recommended production values:

| Setting | Value |
| --- | --- |
| Generate precise transcript | Enabled |
| Interruption threshold | `1-2` words |
| Endpointing | `200-300 ms` |
| Linear delay | `400-500 ms` |
| User online detection | Enabled |
| User online prompt | `Hi, are you still there?` |
| User online timer | `8-15 seconds` |

Tuning:

- If agent cuts off users, increase endpointing and linear delay.
- If agent feels slow, reduce TTS buffer size and prompt length.
- If transcripts are poor, switch STT or add keyword boosts.

## 8. Call Tab

### Telephony

Use a stable number per brand.

Phone number format:

```text
+91XXXXXXXXXX
```

Use E.164 format everywhere.

### Noise Cancellation

Start:

```text
50-70
```

Increase for noisy leads. Decrease if speech gets clipped.

### Voicemail Detection

Enable for outbound recovery.

Voicemail message:

```text
Hi {customer_name}, this is Priya from the advisory team. We called regarding your enquiry. We will also follow up on WhatsApp. Thank you.
```

### DTMF

Keep disabled for V1 unless you build an IVR.

### Auto Reschedule

Recommended:

```text
Max retries: 1-2
Retry 1: after 30-60 minutes
Retry 2: next day during allowed hours
```

Never retry opt-out, wrong number, or angry leads.

### Timing Restrictions

India real estate:

```text
10:00 AM to 7:30 PM
```

Clinic/healthcare:

```text
10:00 AM to 6:30 PM
```

Respect recipient timezone.

### Call Management

Recommended:

| Setting | Value |
| --- | --- |
| Hangup on user silence | `6-10 seconds` |
| Total call timeout | `300 seconds` |
| High-value call timeout | `420 seconds` |

## 9. Analytics Tab

### Webhook

Enable:

```text
Push execution data to webhook
```

Webhook URL:

```text
https://n8n.leveromate.me/webhook/bolna/call-events
```

Bolna webhook IP documented by Bolna:

```text
13.203.39.153
```

Allowlist it if your infrastructure blocks unknown senders.

### Summarization

Enable post-call summarization.

Good summary must include:

- requirement
- captured qualifier
- objection
- booked/not booked state
- human follow-up need
- next best action

### Extractions

Create a category:

```text
Lead System CRM Fields
```

For predefined extractions, Bolna answer values should include both `Answer value` and `Condition`.

#### Call Outcome

Answer type: predefined

| Answer value | Condition |
| --- | --- |
| `booked` | Lead confirmed a usable visit/appointment/callback slot, or booking tool returned success. |
| `callback_requested` | Lead requested a human callback, but no visit or appointment slot was confirmed. |
| `interested_not_booked` | Lead showed interest and gave useful context, but did not confirm a slot. |
| `nurture_later` | Lead is a fit but timeline is later or undecided. |
| `not_interested` | Lead declined, opted out, or asked not to be contacted. |
| `wrong_number` | Person says this is not the intended lead or wrong number. |
| `no_answer` | No meaningful conversation happened. |
| `needs_human` | Human request, complaint, negotiation, exact details, high-value lead, legal/loan/medical issue, or low AI confidence. |
| `unclear` | Transcript is insufficient or contradictory. |

Prompt:

```text
Classify the final call outcome from the transcript. Use booked only when a clear visit, appointment, consultation, trial, or callback slot was confirmed. Use needs_human when human involvement is required. Use unclear if the transcript is insufficient.
```

#### Lead Intent

Answer type: predefined

| Answer value | Condition |
| --- | --- |
| `high` | Lead is engaged, specific, and ready for a concrete next step. |
| `medium` | Lead is interested but has missing details or unresolved objections. |
| `low` | Lead is vague, browsing, or future-looking. |
| `none` | Lead is not interested, wrong number, unreachable, or opted out. |
| `unclear` | Transcript is too short or noisy to judge. |

Prompt:

```text
Classify lead intent from urgency, specificity, engagement, and willingness to book a visit, appointment, consultation, trial, or callback.
```

#### Visit Or Appointment Slot

Answer type: free text

Prompt:

```text
Extract the confirmed or proposed visit/appointment date, time, and location. If no usable slot exists, return "none".
```

#### Requirement Summary

Answer type: free text

Prompt:

```text
Summarize the lead requirement in one concise sentence. Include location/service, budget if mentioned, timeline, and preference.
```

#### Objections

Answer type: free text

Prompt:

```text
List the lead's objections or concerns. Include price, location, timing, family decision, trust, pain point, comparison, or risk. Return "none" if not mentioned.
```

#### Human Escalation Needed

Answer type: predefined

| Answer value | Condition |
| --- | --- |
| `yes` | Human request, negotiation, complaint, legal/medical/financial complexity, confirmed booking handoff, high value, or low confidence. |
| `no` | No human action is needed beyond normal automated follow-up. |

Prompt:

```text
Return yes if the call needs human follow-up due to human request, negotiation, complaint, legal/medical/financial complexity, appointment confirmation, high value, or low confidence. Otherwise return no.
```

#### Next Best Action

Answer type: free text

Prompt:

```text
Write the single best next action for the consultant, WhatsApp AI, or follow-up workflow. Be specific and action-oriented.
```

#### Sentiment

Answer type: predefined

| Answer value | Condition |
| --- | --- |
| `positive` | Cooperative, interested, thankful, or agreed to next step. |
| `neutral` | Polite or factual without strong emotion. |
| `negative` | Annoyed, doubtful, dismissive, or resistant. |
| `angry` | Clearly upset, complaining, or demanding escalation. |
| `confused` | Unsure why they were called or what should happen next. |
| `unclear` | Not enough transcript signal. |

Prompt:

```text
Classify the lead's sentiment at the end of the call. Use the closest answer value. Prefer unclear if the transcript is too short or noisy.
```

## 10. Tools Tab

Bolna V1 uses three live tools.

### Shared Headers

Every custom function and transfer pre-webhook should send:

```text
Content-Type: application/json
x-internal-token: <BOLNA_TOOL_TOKEN>
```

`BOLNA_TOOL_TOKEN` must match the `Set Config` value in workflows 14, 15, and 16.

### Tool 1: Search Available Projects

Type:

```text
Custom Function
```

Endpoint:

```text
POST https://n8n.leveromate.me/webhook/bolna/tools/catalog-search
```

Use when:

- lead asks what is available
- lead gives location, budget, BHK, treatment, service, branch, or timeline
- agent needs specific options before pushing visit/appointment

Schema:

```json
{
  "name": "search_available_projects",
  "description": "Search approved live catalog records before suggesting any project, property, clinic service, package, appointment option, or site visit option. Use this whenever the lead asks what is available or gives a requirement. Do not invent catalog facts.",
  "pre_call_message": "Let me quickly check the best available options for you.",
  "parameters": {
    "type": "object",
    "properties": {
      "tenant_id": { "type": "string", "description": "Tenant ID from {tenant_id}." },
      "lead_id": { "type": "string", "description": "Lead ID from {lead_id}." },
      "query": { "type": "string", "description": "Natural language search request based on what the lead said." },
      "location": { "type": "string", "description": "Preferred area, branch, or city." },
      "budget": { "type": "string", "description": "Budget range or price expectation." },
      "bhk": { "type": "string", "description": "BHK, property type, or service type." },
      "purpose": { "type": "string", "description": "Self-use, investment, consultation, treatment, trial, or other purpose." },
      "timeline": { "type": "string", "description": "Buying or appointment timeline." },
      "limit": { "type": "integer", "description": "Number of options to return. Usually 2 or 3." },
      "call_sid": { "type": "string", "description": "Bolna call_sid." },
      "execution_id": { "type": "string", "description": "Bolna execution_id." }
    },
    "required": ["tenant_id", "lead_id", "query"]
  },
  "key": "custom_task",
  "value": {
    "method": "POST",
    "url": "https://n8n.leveromate.me/webhook/bolna/tools/catalog-search",
    "headers": {
      "Content-Type": "application/json",
      "x-internal-token": "<BOLNA_TOOL_TOKEN>"
    },
    "param": {
      "tenant_id": "%(tenant_id)s",
      "lead_id": "%(lead_id)s",
      "query": "%(query)s",
      "location": "%(location)s",
      "budget": "%(budget)s",
      "bhk": "%(bhk)s",
      "purpose": "%(purpose)s",
      "timeline": "%(timeline)s",
      "limit": "%(limit)i",
      "call_sid": "%(call_sid)s",
      "execution_id": "%(execution_id)s"
    }
  }
}
```

### Tool 2: Book Site Visit

Type:

```text
Custom Function
```

Endpoint:

```text
POST https://n8n.leveromate.me/webhook/bolna/tools/book-site-visit
```

Use only after the lead confirms date/time or accepts a clear slot.

Schema:

```json
{
  "name": "book_site_visit",
  "description": "Create a confirmed site visit, appointment, consultation, trial, or booking in Supabase. Use only after the lead confirms an exact date/time or accepts a clear offered slot. The AI must not say the booking is confirmed until this tool returns ok true.",
  "pre_call_message": "I will note that visit for you now.",
  "parameters": {
    "type": "object",
    "properties": {
      "tenant_id": { "type": "string", "description": "Tenant ID from {tenant_id}." },
      "lead_id": { "type": "string", "description": "Lead ID from {lead_id}." },
      "booking_type": { "type": "string", "description": "site_visit, appointment, consultation, trial, demo, or callback." },
      "catalog_item_id": { "type": "string", "description": "Catalog item UUID from search_available_projects if known." },
      "project_name": { "type": "string", "description": "Project, service, branch, or package name." },
      "branch_or_location": { "type": "string", "description": "Visit site, branch, clinic, gym, or location." },
      "starts_at": { "type": "string", "description": "Confirmed visit start in ISO 8601 if possible." },
      "ends_at": { "type": "string", "description": "Optional end time." },
      "confirmed": { "type": "boolean", "description": "True only when the lead confirmed the slot." },
      "notes": { "type": "string", "description": "Short call note for the consultant." },
      "call_sid": { "type": "string", "description": "Bolna call_sid." },
      "execution_id": { "type": "string", "description": "Bolna execution_id." }
    },
    "required": ["tenant_id", "lead_id", "starts_at", "confirmed"]
  },
  "key": "custom_task",
  "value": {
    "method": "POST",
    "url": "https://n8n.leveromate.me/webhook/bolna/tools/book-site-visit",
    "headers": {
      "Content-Type": "application/json",
      "x-internal-token": "<BOLNA_TOOL_TOKEN>"
    },
    "param": {
      "tenant_id": "%(tenant_id)s",
      "lead_id": "%(lead_id)s",
      "booking_type": "%(booking_type)s",
      "catalog_item_id": "%(catalog_item_id)s",
      "project_name": "%(project_name)s",
      "branch_or_location": "%(branch_or_location)s",
      "starts_at": "%(starts_at)s",
      "ends_at": "%(ends_at)s",
      "confirmed": "%(confirmed)s",
      "notes": "%(notes)s",
      "call_sid": "%(call_sid)s",
      "execution_id": "%(execution_id)s"
    }
  }
}
```

### Tool 3: Transfer Call

Type:

```text
Built-in Transfer Call
```

Transfer to phone number:

```text
+91XXXXXXXXXX
```

Description:

```text
Transfer the call to a human consultant when the lead asks for a human, is angry, requests negotiation, exact price, legal/loan/medical advice, immediate callback, high-value handling, or anything outside safe AI scope. Before transfer, summarize the reason and context in one sentence.
```

Pre-tool message:

```text
Sure, I will connect you with someone from the team who can help with the exact details.
```

Enable pre-call webhook.

Pre-call webhook URL:

```text
https://n8n.leveromate.me/webhook/bolna/tools/handoff-transfer
```

Pre-call webhook parameters:

```json
{
  "tenant_id": "{tenant_id}",
  "lead_id": "{lead_id}",
  "reason": "%(reason)s",
  "summary": "%(summary)s",
  "call_transfer_number": "%(call_transfer_number)s",
  "call_sid": "%(call_sid)s",
  "execution_id": "{execution_id}",
  "customer_phone": "{customer_phone}",
  "priority": "urgent"
}
```

If Bolna UI supports headers for the pre-call webhook, add:

```text
x-internal-token: <BOLNA_TOOL_TOKEN>
```

If it does not support headers, use a dedicated webhook token query parameter only for this endpoint and update the n8n workflow accordingly before production.

## 11. Make Call API Contract

n8n calls:

```text
POST https://api.bolna.ai/call
```

Headers:

```text
Authorization: Bearer <BOLNA_API_KEY>
Content-Type: application/json
```

Required fields:

```json
{
  "agent_id": "<BOLNA_AGENT_ID>",
  "recipient_phone_number": "+91XXXXXXXXXX"
}
```

n8n also passes `user_data`:

```text
tenant_id
lead_id
customer_name
customer_phone
lead_status
lead_score
lead_source
lead_summary
next_best_action
objections
requirement_json
whatsapp_context_json
call_reason
timezone
catalog_tool_url
booking_tool_url
transfer_tool_url
```

Use these in prompts with curly braces.

## 12. Activation Order

Activate these after credentials and Set Config values are filled:

1. `Memory: Update Lead Summary`
2. `Catalog: Match Offers`
3. `Media: Find Approved Assets`
4. `Booking: Create Appointment or Site Visit`
5. `Human: Escalation Router`
6. `Voice Tool: Search Catalog For Call`
7. `Voice Tool: Book Site Visit From Call`
8. `Voice Tool: Log Transfer And Escalate`
9. `Voice: Queue Bolna Outbound Call`
10. `Voice: Process Bolna Call Webhook`
11. `FollowUp: No Reply Scheduler`

## 13. Test Plan

### Test A: Catalog Tool

Send a POST request:

```json
{
  "tenant_id": "default_tenant",
  "lead_id": "<existing-lead-uuid>",
  "query": "2 BHK near Wakad around 90L",
  "location": "Wakad",
  "budget": "90L",
  "bhk": "2 BHK",
  "limit": 3
}
```

Expected:

- response contains `recommendations`
- Supabase `events` has `voice.catalog.search`

### Test B: Booking Tool

Send:

```json
{
  "tenant_id": "default_tenant",
  "lead_id": "<existing-lead-uuid>",
  "booking_type": "site_visit",
  "project_name": "Test Project",
  "branch_or_location": "Wakad",
  "starts_at": "2026-06-28T16:00:00+05:30",
  "confirmed": true,
  "notes": "Test booking from Bolna"
}
```

Expected:

- response contains `ok: true`
- Supabase `bookings` row created
- lead status becomes `Booked`
- memory updated

### Test C: Transfer Webhook

Send:

```json
{
  "tenant_id": "default_tenant",
  "lead_id": "<existing-lead-uuid>",
  "reason": "Lead asked for human consultant",
  "summary": "Lead wants exact price and callback",
  "call_transfer_number": "+91XXXXXXXXXX",
  "call_sid": "test-call",
  "execution_id": "test-execution",
  "customer_phone": "+91XXXXXXXXXX",
  "priority": "urgent"
}
```

Expected:

- escalation row created
- lead status becomes `Human Takeover`
- `ai_paused=true`
- event `voice.transfer.requested`

### Test D: Full Bolna Call

Use a real test lead with:

- phone
- lead memory
- catalog items
- at least one active project/service

Expected:

- agent references enquiry
- agent calls catalog tool before recommendations
- agent books only after confirmed slot
- call webhook updates `calls`
- memory update happens after final webhook

## 14. Production Checklist

Before going live:

- Supabase schema applied.
- n8n credentials attached.
- All Bolna `Set Config` values filled.
- `BOLNA_TOOL_TOKEN` set to a real random token.
- Bolna webhook URL configured.
- Summarization enabled.
- Extractions created with answer-value conditions.
- Custom functions tested.
- Transfer Call tested with real destination number.
- At least 20 test calls reviewed.
- No hallucinated price/project/service claims.
- No booking confirmation before database write.
- No transfer without escalation record.
- n8n API key rotated after setup.

## 15. Troubleshooting

| Issue | Fix |
| --- | --- |
| Agent recommends fake projects | Tighten prompt and confirm `search_available_projects` tool is enabled. |
| Booking not created | Check `confirmed=true`, `starts_at`, Supabase credential, and workflow 15 activation. |
| Transfer does not log | Check pre-call webhook URL and parameters in Transfer Call tool. |
| Webhook not received | Confirm workflow active and URL is `/webhook/bolna/call-events`. |
| Extraction values are wrong | Add sharper `Condition` text and test extractions against real transcripts. |
| Agent asks known questions | Improve `lead_summary` and reduce prompt clutter. |
| Agent talks too much | Lower tokens, add 2-sentence rule, shorten prompt. |
| Agent interrupts | Increase endpointing and linear delay. |
| Transcript poor | Change STT provider or add keyword boosts. |

