# Bolna AI Setup Guide

This file is intentionally kept as a short pointer to avoid duplicate or conflicting Bolna setup instructions.

Use this as the single source of truth:

```text
n8n_workflows/bolna_production_setup_complete.md
```

The production setup document contains:

- Bolna Agent Tab settings
- LLM Tab settings
- Audio Tab settings
- Engine Tab settings
- Call Tab settings
- Analytics Tab webhook, summarization, and extraction conditions
- Tools Tab setup for live catalog search, site visit booking, and call transfer
- n8n workflow mapping
- Make Call API contract
- activation order
- test plan
- production checklist
- troubleshooting

Prompt and extraction source text lives here:

```text
n8n_workflows/bolna_voice_agent_prompts.md
```

## Which Tool Setup To Follow

Follow only the tool setup in:

```text
n8n_workflows/bolna_production_setup_complete.md
```

V1 Bolna tools are:

1. `search_available_projects`
   - Bolna Custom Function
   - n8n endpoint: `/webhook/bolna/tools/catalog-search`

2. `book_site_visit`
   - Bolna Custom Function
   - n8n endpoint: `/webhook/bolna/tools/book-site-visit`

3. `Transfer Call`
   - Bolna native Transfer Call tool
   - n8n pre-call webhook: `/webhook/bolna/tools/handoff-transfer`

Do not configure older or alternate tool examples from previous drafts.
