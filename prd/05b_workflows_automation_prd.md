# PRD 05B - Workflows and Automation Logic

## Purpose

This document defines the workflows that run the lead conversion system.

The system should be event-driven, retry-safe, and easy to reproduce in n8n.

Detailed build specifications for each workflow are now available in:

- `prd/workflows/00_workflow_implementation_standards.md`
- `prd/workflows/01_whatsapp_inbound_workflow.md`
- `prd/workflows/02_web_form_intake_workflow.md`
- `prd/workflows/03_whatsapp_template_sender_workflow.md`
- `prd/workflows/04_ai_decision_workflow.md`
- `prd/workflows/05_ai_memory_update_workflow.md`
- `prd/workflows/06_catalog_matching_workflow.md`
- `prd/workflows/07_booking_workflow.md`
- `prd/workflows/08_no_reply_followup_workflow.md`
- `prd/workflows/09_ai_call_trigger_workflow.md`
- `prd/workflows/10_ai_call_result_workflow.md`
- `prd/workflows/11_human_escalation_workflow.md`

## Workflow Principle

Every workflow should:

- Read the shared lead profile.
- Write back to the shared lead profile.
- Store events.
- Respect opt-out.
- Respect channel rules.
- Be idempotent.
- Log failures.

## Workflow 1: WhatsApp Inbound

Trigger:

- WhatsApp provider webhook.

Steps:

1. Verify webhook.
2. Normalize payload.
3. Deduplicate event.
4. Find or create lead.
5. Store inbound message.
6. Update WhatsApp service window.
7. Run AI intent and memory extraction.
8. Generate AI response.
9. Send response if allowed.
10. Update lead memory.
11. Update score and status.
12. Schedule follow-up if needed.

## Workflow 2: Web Form Intake

Trigger:

- Web form submission.

Steps:

1. Validate form.
2. Create or update lead.
3. Store source and campaign.
4. Score initial lead.
5. Send WhatsApp template if allowed.
6. Schedule response wait.
7. If no reply, queue AI call if score qualifies.

## Workflow 3: Template Sender

Trigger:

- External lead or expired WhatsApp window.

Steps:

1. Check consent.
2. Check opt-out.
3. Pick correct template.
4. Fill variables.
5. Send via provider.
6. Store outbound message.
7. Store provider message ID.
8. Wait for reply or status update.

## Workflow 4: AI Decision

Trigger:

- New inbound message.
- Call result.
- Manual test.
- Scheduled follow-up.

Steps:

1. Read lead profile.
2. Read structured memory.
3. Read recent conversation.
4. Load industry playbook.
5. Call LLM with tools and structured output.
6. Validate AI decision JSON.
7. Execute allowed action.
8. Store response and decision.
9. Update memory and score.

## Workflow 5: AI Memory Update

Trigger:

- Meaningful message or call completion.

Steps:

1. Read existing lead memory.
2. Read latest message or call summary.
3. Extract fields.
4. Merge without losing old useful context.
5. Update structured memory.
6. Update summary.
7. Update next best action.
8. Create audit log.

## Workflow 6: Catalog Matching

Trigger:

- AI needs recommendation.

Steps:

1. Read lead memory.
2. Search catalog.
3. Filter by industry.
4. Filter by budget, location, service, branch, or need.
5. Rank results.
6. Return top recommendations.
7. AI explains why.
8. AI proposes booking.

## Workflow 7: Booking

Trigger:

- Lead agrees to visit, appointment, consultation, or trial.

Steps:

1. Confirm desired day.
2. Confirm time.
3. Check availability.
4. Create booking.
5. Assign staff.
6. Send confirmation.
7. Notify staff.
8. Update lead status to Booked.
9. Schedule reminder.

## Workflow 8: No Reply Follow-Up

Trigger:

- No inbound response after configured delay.

Steps:

1. Check opt-out.
2. Check booking status.
3. Check WhatsApp window.
4. If inside window, send normal follow-up.
5. If outside window, send approved template if allowed.
6. If high score and no reply, queue AI call.
7. If repeated no response, move to Nurture or Cold.

## Workflow 9: AI Call Trigger

Trigger:

- No WhatsApp reply.
- User asked for call.
- High-intent lead.
- Pending booking confirmation.

Steps:

1. Read lead profile.
2. Read conversation summary.
3. Prepare call context.
4. Choose voice provider.
5. Queue outbound call.
6. Store call record.
7. Wait for call webhook.

## Workflow 10: AI Call Result

Trigger:

- Voice provider webhook.

Steps:

1. Verify webhook.
2. Store raw payload.
3. Update call status.
4. Store transcript and summary.
5. Extract structured fields.
6. Update lead memory.
7. Update lead status.
8. Book or follow up if needed.
9. Escalate to human if needed.

## Workflow 11: Human Escalation

Trigger:

- AI confidence low.
- High-value lead.
- User asks for human.
- Safety issue.
- Complaint.
- Booking confirmed.

Steps:

1. Create escalation.
2. Assign user or team.
3. Send notification.
4. Pause AI if configured.
5. Show summary and next best action.

## Workflow Reliability

Every workflow should include:

- Idempotency.
- Retries.
- Error logging.
- Dead-letter state.
- Alerting.
- Audit logs.
- Provider payload storage.

## n8n Best Practice

Use separate workflows for:

- Intake.
- AI decision.
- Sending.
- Follow-up.
- Error handling.

n8n supports separate error workflows using the Error Trigger.

Reference: https://docs.n8n.io/flow-logic/error-handling/
