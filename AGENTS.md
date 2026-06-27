# Project Agent Instructions

## Project Purpose

This repository designs an n8n-based AI lead handling system for inbound-heavy businesses such as real estate agencies, clinics, dental practices, gyms, and med spas.

The system must feel like one intelligent advisor, not disconnected automations. WhatsApp AI, voice AI, dashboard, CRM, human consultants, and follow-up workflows must share the same lead record and lead memory.

## Core Build Rule

When creating or editing n8n workflows for this project, use real n8n AI Agent architecture for conversational behavior:

- Use `@n8n/n8n-nodes-langchain.agent` for the WhatsApp conversation brain.
- Connect chat model nodes through `ai_languageModel`.
- Connect memory nodes through `ai_memory`.
- Connect tool nodes through `ai_tool`.
- Connect structured output parsers through `ai_outputParser`.
- Use sub-workflow tools for reusable business actions such as project search, media lookup, WhatsApp sending, booking, memory updates, and human escalation.

Do not replace the core WhatsApp advisor with a plain HTTP call to an LLM unless the user explicitly asks for a minimal prototype.

## Example Workflow Corpus

Before redesigning the lead-system workflows, study the example workflows in:

`prd/workflows/Example_n8n_workflows`

Important patterns learned from those examples:

- Agent shell workflows normalize the inbound surface, then call an agent.
- Good agent workflows separate deterministic I/O from model reasoning.
- Tool workflows expose a typed input schema and are called with `$fromAI()` only for values the model should decide.
- The `AI Marketing Team Workflows.zip` example is the clearest pattern for agent-triggered workflow tools: one router agent uses multiple `@n8n/n8n-nodes-langchain.toolWorkflow` nodes, each connected to the agent through `ai_tool`, to call focused workflows such as `Create Image`, `Edit Image`, `Search Images`, `Blog Post`, `LinkedIn Post`, and `Faceless Video`.
- Each workflow used as an agent tool starts with `n8n-nodes-base.executeWorkflowTrigger` and declares its input fields. The caller tool node maps those fields with `workflowInputs.mappingMode = defineBelow`.
- In that example, channel identity such as `chatID` is passed deterministically from the trigger context, while creative/request fields such as `imagePrompt`, `blogTopic`, `targetAudience`, `request`, or `videoTopic` are filled with `$fromAI()`. Use the same split in this lead system: pass `tenant_id`, `lead_id`, `phone`, `session_id`, and provider context deterministically, and use `$fromAI()` only for model-decided business inputs.
- Stable identifiers such as `lead_id`, `tenant_id`, `phone`, and `session_id` must be plumbed deterministically, not invented by the model.
- Media workflows should first search an approved media database, then send selected media through a sender workflow.
- Booking workflows should check/confirm availability and details before creating appointments.
- Memory must use a stable session key and should also update durable lead memory in Supabase.
- Structured output parsers are useful when downstream workflow branches need reliable JSON.

## Lead System Workflow Principles

The WhatsApp AI advisor must have tools for:

- Loading and using lead profile context.
- Searching project/property/service catalog data.
- Finding approved media assets such as brochures, floor plans, maps, images, videos, and price sheets.
- Sending WhatsApp text, template, and media messages.
- Booking site visits or appointments.
- Updating shared lead memory.
- Escalating or handing off to a human consultant.

The agent must not hallucinate project data, media URLs, appointment confirmations, discounts, legal claims, medical advice, or financing outcomes. If it needs facts, it must use a tool.

## Workflow Generation

The current workflow generator is:

`tools/generate_n8n_workflows.js`

Regenerate workflows with:

```powershell
node tools/generate_n8n_workflows.js
```

Validate generated workflows with a JSON parse and connection check before reporting completion.

The importable workflow directory is:

`n8n_workflows/importable`

## Hosted n8n

Do not push workflows to hosted n8n unless the user explicitly asks. The user may delete hosted workflows during design iterations.

If pushing is explicitly requested, use:

`tools/push_n8n_workflows.js`

Do not store API keys in repo files. Pass them through process environment variables for the command only.

## Credentials And Free Plan Constraints

Every workflow should have a second node named `Set Config` for editable non-secret or user-provided configuration.

Native credential-backed nodes still require n8n credentials:

- Native Supabase nodes require a Supabase credential.
- LangChain/OpenAI Chat Model nodes require an OpenAI credential.
- Provider-specific native nodes require their provider credentials.

Do not pretend those credentials can be read from `Set Config` if the native node does not support that.

## Supabase

The schema file is:

`supabase/schema.sql`

Prefer native Supabase nodes for database reads/writes in n8n workflows. Use HTTP Request for Supabase only when a native node cannot support a required operation and document why.

## Validation Checklist

Before finishing workflow work:

- Confirm each workflow JSON parses.
- Confirm each workflow has `Set Config` as the second node unless there is a specific reason not to.
- Confirm AI Agent subnodes are connected with `ai_*` connections, not normal `main` connections.
- Confirm the WhatsApp advisor has tool access to catalog, approved media, WhatsApp sending, booking, memory update, and human handoff.
- Confirm no workflow contains accidental `$env` usage unless the user has explicitly allowed environment variables.
- Confirm no credentials or API keys were written to disk.

## Documentation Style

Keep PRD and workflow docs specific and operational. Prefer exact node names, tool responsibilities, input/output shapes, and validation steps over broad architecture language.

## Production Learnings Log

Before changing workflow logic, prompts, memory behavior, tool wiring, hosted n8n flows, or Supabase context shaping, read:

`prd/09_production_learnings_agent_robustness.md`

Update that file whenever testing reveals a new production failure pattern, hallucination cause, tool loop, schema issue, prompt lesson, or robustness rule.
