# Production Learnings: Agent Robustness

This is the living production-learning log for the lead-system. Read this file before changing n8n workflows, prompts, memory, tool wiring, or hosted debugging behavior. Update it whenever live testing reveals a failure pattern, hallucination source, loop, schema mismatch, or production hardening rule.

## 2026-06-27: WhatsApp Agent Hallucination From Overloaded Recent Messages

### What Happened

The WhatsApp conversation decision agent received a payload where:

- `latest_message` was simple: `Hi, I am Looking for properties in Hyderabad`.
- `lead.status` and `next_best_action` already contained high-intent state from previous test runs.
- `recent_messages` included many repeated old inbound test messages about Kokapet, budget 3 to 5 crore, approved images, floor plans, and Saturday site visits.
- `shared_memory` was empty, so the model had no clean durable summary to separate real user intent from test-history noise.

The model then behaved as if the current lead was still asking for Kokapet images, floor plans, and a Saturday visit, even though the latest message only asked generally for Hyderabad properties.

### Root Cause

The agent was given too much raw conversation history and not enough curated state.

Raw `recent_messages` are useful for continuity, but they are dangerous when:

- They include repeated test messages.
- They are all inbound messages with no assistant replies, making the conversation look unresolved.
- Old high-intent messages conflict with the current latest message.
- The prompt does not explicitly say that `latest_message` is the only current user instruction.
- The agent has tool access and tries to satisfy old unresolved requests.

This causes three production problems:

- Hallucination: the agent infers requirements that the user did not say in the latest turn.
- Tool loops: the agent repeatedly calls catalog/media tools for old requests.
- Wrong next action: the agent pushes booking/media when it should ask a fresh qualifier.

### Correct Context Contract

The WhatsApp decision agent should not receive full raw message rows by default. It already has `Lead Conversation Memory` connected through `ai_memory`, with a stable session key and `contextWindowLength: 50`.

It also does not need plumbing identifiers in the main prompt. Fields such as `lead_id`, `tenant_id`, `phone`, `session_id`, WhatsApp window status, provider IDs, internal tokens, and workflow IDs should be handled by deterministic Set nodes, Code nodes, tool mappings, and downstream update nodes.

Therefore the explicit main input should be very small. Pass only the current-turn facts the agent needs for conversation quality:

```json
{
  "latest_message": "Hi, I am Looking for properties in Hyderabad",
  "lead_name": "Mohit",
  "current_status": "New",
  "lead_summary": ""
}
```

Optional fields should be added only when they directly affect the current decision:

- `current_turn_intent`
- `opt_out_detected`
- `known_requirement_summary`
- `prefetched_catalog`
- `prefetched_media`

Do not pass raw `recent_messages` into the main agent text when memory is connected.

### Final Lean Agent Contract

After rereading the main system logic, the WhatsApp agent should stay lean. The system already has n8n workflow nodes for IDs, WhatsApp rules, tools, booking, media sending, database updates, follow-up, and human escalation. The agent should only decide the conversational and lead-understanding fields.

Default agent input:

```json
{
  "name": "Mohit",
  "latest_message": "Hi, I am Looking for properties in Hyderabad",
  "current_status": "New",
  "lead_summary": ""
}
```

Do not pass raw `recent_messages` into the main agent text when the memory node is connected. Do not pass plumbing fields such as `lead_id`, `tenant_id`, `phone`, `session_id`, provider IDs, workflow IDs, WhatsApp window state, credentials, table names, or API metadata.

Implementation detail for n8n:

- The item entering the AI Agent should still carry deterministic runtime fields for tool mappings.
- Use a node like `Build Agent Runtime Context` with `tenant_id`, `lead_id`, `phone`, `channel`, `session_id`, and `agent_prompt_context`.
- The AI Agent `text` field should serialize only `agent_prompt_context`.
- Tool workflow nodes should read `tenant_id`, `lead_id`, and phone from `Build Agent Runtime Context`, not from model output.
- This keeps IDs hidden from the prompt while keeping `toolWorkflow` calls reliable.

Required agent output:

```json
{
  "reply_message": "Sure, I can help with Hyderabad properties. Are you looking for an apartment, villa, or plot, and do you have a budget range in mind?",
  "updated_lead_status": "Needs Follow Up",
  "field_updates": {
    "preferred_location": "Hyderabad"
  },
  "lead_summary": "Mohit is looking for properties in Hyderabad. Property type, budget, timeline, and site visit preference are not known yet.",
  "lead_score": 35
}
```

Required output fields:

- `reply_message`: exact message to send to the lead on WhatsApp.
- `updated_lead_status`: current classification after this turn.
- `field_updates`: only newly collected or corrected business fields from this turn.
- `lead_summary`: concise shared summary for WhatsApp AI, Calling AI, dashboard, and humans.
- `lead_score`: 0 to 100 score based on fit, urgency, behavior, and conversion intent.

Allowed `updated_lead_status` values:

- `New`
- `Engaged`
- `Needs Follow Up`
- `Nurture`
- `Booked`
- `Opt Out`
- `Cold`
- `Human Takeover`

Rules:

- Every top-level output field above is required.
- `updated_lead_status` is the agent's business classification, not a direct database command by itself.
- `field_updates` should contain user requirements only, not IDs or workflow metadata.
- `field_updates` should be treated as a patch, not a full CRM replacement. Downstream nodes must not overwrite existing good CRM values with `null`.
- `lead_summary` should contain requirement, budget, location, property type/BHK, purpose, timeline, project interest, objections, visit status, and next useful action when known.
- `lead_score` should be conservative. Do not mark a lead hot from one vague message.
- Downstream Set/Switch/tool nodes should attach `lead_id`, `tenant_id`, phone, channel, WhatsApp window, and API credentials after the agent output.
- The agent must not invent project IDs, media URLs, booking IDs, appointment confirmations, prices, discounts, or legal/finance claims.
- Booking is not confirmed just because the agent says so. The booking workflow must check slots, create the record, then return the confirmation message or escalation result.
- Media is not sent just because the lead asks for it. The approved media workflow must find approved assets and the sender workflow must actually send them.

Recommended `field_updates` keys for real estate:

- `preferred_location`
- `budget`
- `property_type`
- `bhk`
- `purpose`
- `timeline`
- `financing_status`
- `project_interest`
- `site_visit_preference`
- `site_visit_status`
- `objections`
- `opt_out`
- `human_requested`

### Memory Node Rule

Use the n8n memory node as the conversation history source:

```json
{
  "sessionIdType": "customKey",
  "sessionKey": "={{ $('Prepare Agent Input').first().json.session_id }}",
  "contextWindowLength": 50
}
```

Rules:

- `session_id` must be stable, for example `tenant_id:lead_id:whatsapp`.
- The memory node should carry previous agent/user turns.
- The main prompt should not duplicate the same history from Supabase.
- Supabase `messages` remain the audit log and dashboard source, not the normal prompt payload.
- Use durable `lead_memory` for cross-channel summary shared with voice AI and humans.
- The memory key can use `lead_id` and `tenant_id` internally, but those fields do not need to be shown to the model in the main prompt.

### Message History Rule

Default production rule:

- Pass `latest_message` always.
- Pass lead display name only when useful for personalization.
- Do not pass `lead_id`, `tenant_id`, phone, WhatsApp window status, provider IDs, or internal tokens to the model in the main prompt.
- Keep those fields in deterministic workflow state for tool mappings and database updates.
- Do not pass 12 raw inbound rows.
- Do not pass raw `recent_messages` if `Lead Conversation Memory` is connected and stable.
- Only pass 1 or 2 extra important facts when needed, such as a known project interest or active booking intent.
- Prefer durable `lead_memory.summary` over raw `recent_messages` when cross-channel continuity is needed.
- Exclude test messages from production agent context.
- Exclude duplicate or near-duplicate messages.
- Do not include provider raw payloads in the agent prompt.
- Do not let old inbound messages override the latest message.

If durable memory exists, use it as the main continuity source. Raw history should be fallback evidence, not the agent's primary memory.

### Prompt Rule

The system prompt must include:

```text
The latest_message is the current user instruction. Use older conversation summary only as background. Do not act on old requests unless the latest_message confirms or continues them. If the latest message is broad or vague, ask one fresh qualifier instead of assuming old requirements.
```

### Tool Rule

Do not give the agent unlimited freedom to call tools based only on raw history.

For production stability:

- Pre-classify current turn intent before the agent.
- Pre-fetch catalog/media deterministically when the current turn clearly asks for them.
- Inject the pre-fetched results into agent context.
- Let the agent write the advisor reply from those results.
- Keep side-effect tools such as WhatsApp send, booking, memory update, and escalation behind stricter gates.

### Recommended Workflow Change

In `AI: Lead Conversation Decision`:

1. Add a deterministic `Classify Current Turn` step before the agent.
2. Add `Build Agent Context` that creates a compact context object.
3. Replace raw `recent_messages: $('Load Recent Messages').all().map(...)` with the minimal explicit context:
   - `latest_message`
   - `lead_name`
   - 1 or 2 important current facts only when needed
4. Prefetch catalog/media outside the agent when intent is clear.
5. Keep deterministic fields such as `lead_id`, `tenant_id`, phone, WhatsApp window status, provider IDs, and tokens outside the model prompt.
6. Keep the Agent focused on response strategy and conversion, not data retrieval loops.

### Acceptance Test

Given latest message:

```text
Hi, I am Looking for properties in Hyderabad
```

Expected response behavior:

- Do not assume Kokapet.
- Do not assume 3 to 5 crore budget.
- Do not mention Saturday visit unless the latest message says it.
- Ask one qualifier, for example: preferred area, budget range, or apartment/villa.
- Status should be `Needs Follow Up` or `Engaged`, not `Booked`.
- Tool calls are optional. If catalog is used, it must be based on Hyderabad only.
- Output should not include `lead_id`, `tenant_id`, phone, provider IDs, workflow IDs, or API metadata.

### Current Production Lesson

The agent does not need more inbound messages in the main prompt. It needs cleaner current-turn state.

More raw messages made the agent less accurate because it treated repeated historical test messages as active user intent. The right fix is:

- minimal explicit main input
- stable `Lead Conversation Memory` with `contextWindowLength: 50`
- durable lead summary for cross-channel handoff
- turn classification
- deterministic catalog/media prefetching when needed
- deterministic downstream Set nodes for IDs, channel, credentials, database writes, and WhatsApp routing

Do not increase the Supabase recent-message limit to solve memory. Use the memory node for conversation continuity.

## 2026-06-27: n8n-nodes-langchain JSON Tool Validation Error

### What Happened

The agent decision workflow (execution `16194`) failed at the `Update Shared Lead Memory` tool node with the error:
`Received tool input did not match expected schema`
`? Value must be a non-empty object or a non-empty array`
`    at structured_json`

### Root Cause

The `Update Shared Lead Memory` tool defined `structured_json` as type `'json'` using `$fromAI('structured_json', '...', 'json')`. If the model outputted an empty object `{}` because no qualification fields were extracted yet, the `n8n-nodes-langchain` tool node validation failed because it enforces that `'json'` parameters must be non-empty objects or non-empty arrays.

### Correct Implementation

If a tool parameter might be empty or an empty object from the AI model, do not use type `'json'` in the `$fromAI` definition.
Instead, use type `'string'` and parse it downstream:
1. Define the parameter as `$fromAI('structured_json', 'JSON string...', 'string')`
2. In the tool mapping schema, set `type: "string"`
3. In the downstream workflow (e.g., `05_internal_memory_update.json`), manually check if the parameter is a string and `JSON.parse` it safely, falling back to `{}` if empty or invalid.

This prevents the strict non-empty object validation error in the AI tool mapping layer and makes the workflow robust against empty AI outputs.
