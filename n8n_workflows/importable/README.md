# n8n Importable Workflow Pack

Generated from the PRD docs, czlonkowski/n8n-skills guidance, and n8n native Supabase node behavior.

## Important Setup

- Every workflow has a second node named Set Config. Fill workflow-specific API keys, URLs, template names, and thresholds there.
- n8n native Supabase nodes require an n8n Supabase credential. This credential cannot be read from Set Config. Attach your Supabase credential to every Supabase node before activation.
- The WhatsApp AI Agent workflow uses n8n OpenAI Chat Model nodes. Attach your OpenAI credential to Main Chat Model and Fixer Chat Model before activation.
- Workflows are generated inactive by default.
- Use the schema in ../../supabase/schema.sql before activating these workflows.
- YCloud WhatsApp sending uses POST https://api.ycloud.com/v2/whatsapp/messages with X-API-Key auth, matching the YCloud enqueue message docs.
- Bolna outbound calling uses POST https://api.bolna.ai/call with bearer auth, agent_id, recipient_phone_number, and user_data variables, matching the Bolna Make Voice AI Call docs.
- Bolna live tools use custom-function webhooks for catalog search and booking, plus a Transfer Call pre-webhook for human handoff logging.
- Configure the Bolna agent with ../bolna_production_setup_complete.md. The prompt and extraction source text is in ../bolna_voice_agent_prompts.md.

## Import / Activation Order

1. 03_internal_whatsapp_send_ycloud.json
2. 05_internal_memory_update.json
3. 06_internal_catalog_match.json
4. 13_internal_media_lookup.json
5. 07_internal_booking_create.json
6. 11_internal_human_escalation.json
7. 04_internal_ai_decision_openai.json
8. 09_internal_bolna_call_trigger.json
9. 01_inbound_ycloud_whatsapp.json
10. 02_web_form_intake.json
11. 08_no_reply_followup_scheduler.json
12. 10_bolna_call_result_webhook.json
13. 14_bolna_tool_catalog_search.json
14. 15_bolna_tool_book_site_visit.json
15. 16_bolna_tool_handoff_transfer.json
16. 12_error_capture_workflow.json

After importing the tool workflows, open 04_internal_ai_decision_openai.json and fill these workflow ID fields in Set Config:

- SEND_WHATSAPP_WORKFLOW_ID -> Send: WhatsApp via YCloud
- MEMORY_UPDATE_WORKFLOW_ID -> Memory: Update Lead Summary
- CATALOG_MATCH_WORKFLOW_ID -> Catalog: Match Offers
- MEDIA_LOOKUP_WORKFLOW_ID -> Media: Find Approved Assets
- BOOKING_CREATE_WORKFLOW_ID -> Booking: Create Appointment or Site Visit
- HUMAN_ESCALATION_WORKFLOW_ID -> Human: Escalation Router

The toolWorkflow nodes read those values from Set Config. The generated REPLACE_WITH_* workflow IDs are intentional placeholders because n8n assigns actual workflow IDs at import time.

## Webhook Paths

- POST /webhook/ycloud/whatsapp
- POST /webhook/leads/web-form
- POST /webhook/bolna/call-events
- POST /webhook/internal/send-whatsapp
- POST /webhook/internal/ai-decision
- POST /webhook/internal/memory-update
- POST /webhook/internal/catalog-match
- POST /webhook/internal/media-lookup
- POST /webhook/internal/booking-create
- POST /webhook/internal/bolna-call-trigger
- POST /webhook/internal/human-escalation
- POST /webhook/bolna/tools/catalog-search
- POST /webhook/bolna/tools/book-site-visit
- POST /webhook/bolna/tools/handoff-transfer

## Bolna Live Tool Setup

Configure these in Bolna Tools:

- Custom Function search_available_projects -> POST /webhook/bolna/tools/catalog-search
- Custom Function book_site_visit -> POST /webhook/bolna/tools/book-site-visit
- Transfer Call tool pre-call webhook -> POST /webhook/bolna/tools/handoff-transfer

For all three, set header x-internal-token to the same value as BOLNA_TOOL_TOKEN in each tool workflow's Set Config. The default placeholder does not enforce auth so you can test quickly, but production should use a real token.

## Notes

- Supabase native node does not support upsert, so create/update patterns are used where needed.
- Provider/API HTTP nodes read keys from Set Config rather than $env.
- Agent tool workflows include an Execute Workflow Trigger named When Called By Agent Tool with typed inputs, plus an internal webhook entrypoint for deterministic workflow calls.
- Assign 12_error_capture_workflow.json manually as the Error Workflow for unattended workflows.
