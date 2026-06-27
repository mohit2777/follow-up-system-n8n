# PRD 05 - Data Model

## Purpose

This document defines the core data model.

The system should be event-driven and memory-first.

## Core Data Principle

Every workflow must update the same lead profile.

WhatsApp AI, voice AI, dashboard, CRM, and human staff should not maintain separate records.

## Core Tables

Recommended tables:

- tenants.
- users.
- teams.
- leads.
- lead_identities.
- conversations.
- messages.
- calls.
- bookings.
- catalog_items.
- media_assets.
- ai_agents.
- prompt_versions.
- lead_memory.
- lead_scores.
- follow_up_tasks.
- escalations.
- templates.
- provider_connections.
- events.
- audit_logs.
- webhook_deliveries.

## tenants

Stores business account.

Fields:

- id.
- name.
- industry.
- timezone.
- default_language.
- business_hours.
- created_at.
- active.

## leads

Stores master lead profile.

Fields:

- id.
- tenant_id.
- name.
- phone.
- email.
- source.
- campaign.
- status.
- score.
- assigned_user_id.
- opt_out.
- created_at.
- updated_at.
- last_activity_at.
- next_best_action.
- follow_up_due_at.

## lead_identities

Stores multiple channel identities.

Fields:

- id.
- tenant_id.
- lead_id.
- channel.
- provider.
- external_id.
- phone.
- email.
- created_at.

Use this to map:

- WhatsApp ID.
- Phone number.
- Web form ID.
- CRM ID.
- Voice provider customer ID.

## lead_memory

Stores structured and natural memory.

Fields:

- lead_id.
- tenant_id.
- industry.
- structured_json.
- summary.
- objections.
- last_recommendation.
- next_best_action.
- confidence.
- updated_by.
- updated_at.

## messages

Stores all chat messages.

Fields:

- id.
- tenant_id.
- lead_id.
- channel.
- provider.
- direction.
- message_type.
- body.
- media_asset_id.
- provider_message_id.
- status.
- sent_at.
- received_at.
- raw_payload.

## calls

Stores AI and human call records.

Fields:

- id.
- tenant_id.
- lead_id.
- provider.
- direction.
- status.
- phone_from.
- phone_to.
- started_at.
- ended_at.
- duration_seconds.
- transcript.
- summary.
- recording_url.
- extracted_json.
- next_action.
- raw_payload.

## bookings

Stores site visits, appointments, trials, and consultations.

Fields:

- id.
- tenant_id.
- lead_id.
- booking_type.
- catalog_item_id.
- staff_user_id.
- branch_or_location.
- starts_at.
- ends_at.
- status.
- confirmation_sent.
- reminder_sent.
- notes.

## catalog_items

Stores what the AI can recommend.

Real estate examples:

- Project.
- Unit.
- Property.

Clinic examples:

- Doctor.
- Department.
- Service.

Med spa examples:

- Treatment.
- Package.
- Consultation type.

Gym examples:

- Membership plan.
- Trial.
- Class.

## media_assets

Stores approved files for sending.

Fields:

- id.
- tenant_id.
- catalog_item_id.
- asset_type.
- title.
- url.
- language.
- approval_status.
- channel_allowed.
- expires_at.

## events

Stores normalized system events.

Fields:

- id.
- tenant_id.
- event_type.
- lead_id.
- provider.
- provider_event_id.
- payload.
- occurred_at.
- processed_at.
- status.

## webhook_deliveries

Stores raw incoming webhooks.

Fields:

- id.
- provider.
- tenant_id.
- signature_valid.
- idempotency_key.
- raw_payload.
- received_at.
- processed_at.
- status.
- error_message.

## Related Workflow PRD

Automation logic is defined separately in:

- `05b_workflows_automation_prd.md`
