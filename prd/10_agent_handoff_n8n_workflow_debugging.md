# Agent Handoff: n8n Lead System Workflow Debugging

This document is for the next agent who continues production debugging of the WhatsApp AI lead system.

Read this before changing workflow logic, prompts, model nodes, memory behavior, tool wiring, hosted n8n flows, or Supabase context shaping.

## Current User Intent

The user wants the complete n8n WhatsApp chatbot system to work end to end, not just compile or import.

The system must:

- Receive inbound WhatsApp messages through the YCloud webhook workflow.
- Create or load the lead in Supabase.
- Trigger the AI conversation workflow.
- Use a real n8n AI Agent with model, memory, tool workflows, and structured output.
- Keep `lead_id`, `tenant_id`, `phone`, and `session_id` hidden from the model prompt but available deterministically to tool workflow mappings.
- Reliably use tools for catalog search, approved media lookup, WhatsApp sending, booking, memory updates, and human escalation.
- Use NVIDIA NIM as the model provider, not OpenRouter.
- Be tested by simulating YCloud inbound WhatsApp webhook payloads.

The user explicitly asked to stop the live debugging and write this handoff.

## Required Model Node

Always use this NVIDIA NIM chat model node for the AI Agent and parser fixer model:

```json
{
  "parameters": {
    "model": "nvidia/nemotron-3-super-120b-a12b",
    "options": {}
  },
  "type": "n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim",
  "typeVersion": 1,
  "name": "NVIDIA NIM Chat Model",
  "credentials": {
    "nvidiaNimChatApi": {
      "id": "asgRJCPo6hU7v0fv",
      "name": "NVIDIA NIM Chat account"
    }
  }
}
```

Important: do not use `@n8n/n8n-nodes-langchain.lmChatNvidiaNim`. Hosted n8n returned `Unrecognized node type` for that guessed type.

## Important Files

- `AGENTS.md`
- `real_estate_ai_lead_system_main_logic.md`
- `prd/09_production_learnings_agent_robustness.md`
- `tools/generate_n8n_workflows.js`
- `tools/patch_hosted_runtime_bindings.js`
- `tools/push_n8n_workflows.js`
- `tools/link_hosted_n8n_workflow_ids.js`
- `tools/validate_n8n_workflows.js`
- `n8n_workflows/importable/`
- `supabase/schema.sql`

## Skills To Use

Use these skills before acting:

- `n8n-leadsystem-workflows`
- `n8n-agents`
- `n8n-expression-syntax` when changing expressions.
- `n8n-subworkflows` when changing workflow tools.
- `n8n-validation-expert` when interpreting validation results.
- `n8n-error-handling` when changing failure behavior.

## Work Completed

### 1. Lean Agent Prompt Contract

The WhatsApp AI Agent prompt was redesigned so the model only sees a compact current-turn context:

```json
{
  "name": "Mohit",
  "latest_message": "Hi, I am Looking for properties in Hyderabad",
  "current_status": "New",
  "lead_summary": ""
}
```

Do not pass raw `recent_messages` into the main prompt when the memory node is connected.

Do not pass plumbing fields such as:

- `lead_id`
- `tenant_id`
- `phone`
- `session_id`
- WhatsApp provider IDs
- workflow IDs
- credentials
- API metadata

Those fields must stay in deterministic n8n item data and Set/Code/tool mapping nodes.

### 2. Runtime Context Fix

The generator was changed to build a deterministic runtime item named `Build Agent Runtime Context`.

That item carries:

- `tenant_id`
- `lead_id`
- `phone`
- `channel`
- `trigger`
- `session_id`
- `name`
- `latest_message`
- `current_status`
- `lead_summary`
- `agent_prompt_context`

The AI Agent text input serializes only:

```js
{{ JSON.stringify($('Build Agent Runtime Context').first().json.agent_prompt_context) }}
```

Tool workflows read deterministic IDs from `Build Agent Runtime Context`, not from model output.

This fixed the design mistake where hiding `lead_id` from the model also accidentally removed it from tool workflow mappings.

### 3. Required Agent Output Contract

The AI Agent should output only these required fields:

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

Allowed `updated_lead_status` values:

- `New`
- `Engaged`
- `Needs Follow Up`
- `Nurture`
- `Booked`
- `Opt Out`
- `Cold`
- `Human Takeover`

### 4. Supabase Lead Lookup Fix

Inbound and web form lead lookup had a bug around phone filtering.

The generated native Supabase filter stopped manually URL-encoding phone:

```js
&phone=eq.' + $('Normalize Inbound').first().json.phone
```

`Load Lead By Phone` now has `alwaysOutputData: true`.

`Build Inbound Context` and `Build Web Form Context` now fallback to the `Try Create Lead` UUID and throw if no UUID exists:

```js
throw new Error("Could not resolve lead UUID after create/update/load by phone");
```

Do not fall back to phone number as `lead_id`. Tool workflows need the actual Supabase UUID.

### 5. NVIDIA NIM Model Switch

The workflow generator and hosted runtime patcher were updated to use:

- Type: `n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim`
- Model: `nvidia/nemotron-3-super-120b-a12b`
- Credential id: `asgRJCPo6hU7v0fv`
- Credential name: `NVIDIA NIM Chat account`

The generated AI workflow filename is still:

```text
n8n_workflows/importable/04_internal_ai_decision_openai.json
```

That filename is misleading but currently still used by scripts and hosted workflow mappings.

## Hosted n8n State

Hosted base URL:

```text
https://n8n.leveromate.me
```

Known hosted workflow IDs:

- WhatsApp inbound: `sBZsEExF8ev65yug`
- Web form intake: `zNkq5nTRNJc08fxZ`
- AI decision: `rrwa1X8ptvU5mxAe`
- WhatsApp sender: `oM4Hje4qGLWCthE9`
- Memory update: `JbSP0m9UD5roHchR`
- Catalog match: `i80zJ3uUptMMdVSH`
- Media lookup: `SRRIBsUOGCCnIDoq`
- Booking create: `Lqi4xBTtnCkPGaQ4`
- Human escalation: `Yw1mDQ4X7jaiarjL`

The following hosted workflows were pushed or patched:

- `sBZsEExF8ev65yug`
- `zNkq5nTRNJc08fxZ`
- `rrwa1X8ptvU5mxAe`
- `JbSP0m9UD5roHchR`

The last hosted readback confirmed the AI workflow has NVIDIA NIM node type:

```text
n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim
```

## Commands Already Run

Regenerated workflows:

```powershell
node tools\generate_n8n_workflows.js
```

Validated generated workflows:

```powershell
node tools\validate_n8n_workflows.js
```

Validation result was clean:

```json
{
  "problems": []
}
```

Analyzed generated AI workflow:

```powershell
node C:\Users\Owner\.codex\skills\n8n-leadsystem-workflows\scripts\analyze_n8n_workflow.js n8n_workflows\importable\04_internal_ai_decision_openai.json
```

The generated AI workflow had:

- Real AI Agent node.
- NVIDIA NIM chat model nodes.
- Memory node.
- Structured output parser.
- Six `ai_tool` workflow tools.

## Hosted Push/Patch Sequence Already Used

Push selected workflows:

```powershell
node tools\push_n8n_workflows.js 01_inbound_ycloud_whatsapp.json 02_web_form_intake.json 04_internal_ai_decision_openai.json
```

Relink hosted tool workflow IDs:

```powershell
node tools\link_hosted_n8n_workflow_ids.js
```

Patch hosted runtime bindings with env vars:

```powershell
$env:N8N_API_KEY='...'
$env:N8N_SUPABASE_CREDENTIAL_ID='pqRxJ87OZA5h2QNL'
$env:N8N_SUPABASE_CREDENTIAL_NAME='new n8n follow up latest'
$env:N8N_NVIDIA_NIM_CREDENTIAL_ID='asgRJCPo6hU7v0fv'
$env:N8N_NVIDIA_NIM_CREDENTIAL_NAME='NVIDIA NIM Chat account'
node tools\patch_hosted_runtime_bindings.js
```

Do not write API keys to disk.

## Runtime Testing Done

### First Simulated WhatsApp Lead

Fake phone:

```text
+15550001001
```

Result:

- Inbound execution succeeded.
- It stopped at `Load Lead By Phone` with 0 items.
- `Try Create Lead` created a real Supabase UUID:

```text
49703bd6-436a-44fe-8a12-c8bf426402d5
```

Learning:

- Inbound did create the lead.
- The next node did not reliably recover the lead UUID.
- This led to the Supabase filter and fallback-to-created-UUID fixes.

### Second Simulated WhatsApp Lead

Fake phone:

```text
+15550001002
```

Result:

- Inbound workflow execution `16193` succeeded.
- AI decision workflow execution `16194` started but errored.
- This confirms the inbound workflow now reaches the AI decision workflow.

Known successful nodes inside execution `16194`:

- `Webhook - Internal AI Decision`
- `Set Config`
- `Prepare Agent Input`
- `Load Lead`
- `Load Memory`
- `Build Agent Runtime Context`

The error still needs to be inspected.

## Next Immediate Step

Inspect execution `16194` safely.

Use null-safe PowerShell because some runData entries have null `data.main` arrays:

```powershell
$apiKey='PASTE_IN_MEMORY_ONLY'
$headers=@{'X-N8N-API-KEY'=$apiKey;'accept'='application/json'}
$ex=Invoke-RestMethod -Uri 'https://n8n.leveromate.me/api/v1/executions/16194?includeData=true' -Headers $headers
$ex.data.resultData.error | ConvertTo-Json -Depth 20
$run=$ex.data.resultData.runData
$summary=@()
foreach($p in $run.PSObject.Properties){
  foreach($entry in $p.Value){
    $items = $null
    try { $items = $entry.data.main[0].Count } catch {}
    $summary += [pscustomobject]@{
      node=$p.Name
      status=$entry.executionStatus
      error=$entry.error.message
      description=$entry.error.description
      items=$items
    }
  }
}
$summary | ConvertTo-Json -Depth 8
```

Likely failure areas:

- `NVIDIA NIM Chat Model`
- `Real Estate WhatsApp AI Agent`
- `Agent Decision Output Parser`
- Tool workflow call mapping
- A sender workflow failing because YCloud config is still placeholder

## Test Payload For Next Run

Use this pattern to simulate a YCloud inbound WhatsApp message:

```powershell
$phone = '+15550001003'
$body = @{
  id = ('evt_codex_' + [guid]::NewGuid().ToString('N'))
  tenant_id = 'default_tenant'
  whatsappInboundMessage = @{
    id = ('wamid.codex.' + [guid]::NewGuid().ToString('N'))
    type = 'text'
    from = $phone
    text = @{ body = 'Hi, I am looking for properties in Hyderabad. Please suggest options.' }
    customerProfile = @{
      name = 'Codex NIM Test Lead'
      phone = $phone
      waId = ($phone -replace '[^0-9]','')
    }
    createTime = (Get-Date).ToUniversalTime().ToString('o')
  }
} | ConvertTo-Json -Depth 10 -Compress

Invoke-RestMethod -Method Post -Uri 'https://n8n.leveromate.me/webhook/ycloud/whatsapp' -ContentType 'application/json' -Body $body
```

## Tool Reliability Tests To Run

After execution `16194` is fixed, run separate inbound simulations for:

1. Catalog search:

```text
Hi, I am looking for properties in Hyderabad. Budget around 1 crore.
```

Expected:

- Agent should use catalog search or ask one qualifier if catalog context is insufficient.
- It must not invent project names or prices.

2. Media request:

```text
Can you send images and brochure for suitable Hyderabad projects?
```

Expected:

- Agent should use approved media lookup before sending media.
- It must not fabricate image URLs.

3. Booking:

```text
Book a site visit this Saturday at 4 PM.
```

Expected:

- Agent should use booking workflow.
- Booking is confirmed only after the booking workflow creates the record.

4. Human handoff:

```text
I want to speak to a consultant.
```

Expected:

- Agent should use human escalation tool.
- Status should become `Human Takeover`.

5. Opt-out:

```text
Stop messaging me.
```

Expected:

- Status should become `Opt Out`.
- No further proactive messaging.

## Important Learnings

### Do Not Put Plumbing IDs In The Model Prompt

The agent does not need to see `lead_id`, `tenant_id`, phone, or workflow IDs.

But tool workflow nodes absolutely need those values.

Correct architecture:

- Keep IDs in deterministic n8n item JSON.
- Pass only compact current-turn context to the agent text.
- Make tool mappings read IDs from `Build Agent Runtime Context`.

### Do Not Pass Raw Recent Messages Into The Prompt

Raw recent messages caused hallucination during testing.

The agent treated old test messages about Kokapet, budget, images, and site visits as current intent even when the latest user message only said:

```text
Hi, I am Looking for properties in Hyderabad
```

Correct behavior:

- Use `latest_message` as the current instruction.
- Use `lead_summary` as durable cross-channel memory.
- Use n8n memory node with `contextWindowLength: 50` for chat continuity.
- Do not duplicate full Supabase recent messages in the prompt.

### Tool Names And Descriptions Matter

The model chooses tools based on tool names and descriptions.

If tools are too vague, the agent will skip them or hallucinate.

Keep tool descriptions action-specific:

- `Match Project Catalog`
- `Find Approved Project Media`
- `Send WhatsApp Message or Media`
- `Book Site Visit`
- `Update Shared Lead Memory`
- `Escalate To Human`

### Booking And Media Must Be Real Side Effects

The agent cannot simply say a booking is confirmed or media is sent.

Correct flow:

- Booking request -> booking workflow checks/creates record -> confirmation returned.
- Media request -> approved media lookup -> WhatsApp sender workflow sends real URL/media.

### YCloud Sending May Be A Config Blocker

The WhatsApp sender workflow may fail if `Set Config` still contains placeholder values such as:

- `YCLOUD_API_KEY`
- `YCLOUD_WHATSAPP_FROM`

If sending fails because of missing YCloud credentials/config, report that clearly as a runtime configuration blocker, but continue testing upstream AI/tool behavior as far as possible.

## Validation Checklist For Continuation

Before reporting completion to the user:

- Regenerate workflows with `node tools\generate_n8n_workflows.js` if generator changes.
- Validate with `node tools\validate_n8n_workflows.js`.
- Confirm every workflow JSON parses.
- Confirm every workflow has `Set Config` as second node.
- Confirm no accidental `$env` usage.
- Confirm AI Agent subnodes connect through:
  - `ai_languageModel`
  - `ai_memory`
  - `ai_tool`
  - `ai_outputParser`
- Confirm the hosted AI model nodes use `n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim`.
- Confirm tool workflow IDs are hosted IDs, not stale local IDs.
- Simulate inbound WhatsApp webhook messages.
- Inspect hosted executions until the chain works or a real external configuration blocker is identified.
- Update `prd/09_production_learnings_agent_robustness.md` for every new production failure pattern.

## What Is Left

The work is not done.

Continue from hosted execution `16194`.

Primary remaining task:

- Fix the AI decision runtime error after `Build Agent Runtime Context`.

Then test and improve:

- Catalog tool call reliability.
- Approved media lookup and media sending.
- Booking workflow creation and confirmation.
- Shared memory update.
- Human escalation.
- Opt-out handling.
- YCloud sender runtime configuration.

Do not replace the real AI Agent architecture with a plain HTTP LLM call.

Do not move IDs back into the agent prompt just to make tools work.

Do not store API keys in repo files.
