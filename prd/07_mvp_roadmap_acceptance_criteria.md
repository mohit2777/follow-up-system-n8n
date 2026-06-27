# PRD 07 - MVP Roadmap and Acceptance Criteria

## Purpose

This document turns the PRD into buildable milestones.

The MVP should prove one thing:

An AI lead advisor can turn inbound leads into booked appointments, site visits, trials, or consultations while keeping humans informed.

## MVP Industry Priority

Start with two playbooks:

1. Real estate.
2. Med spa or clinic.

Reason:

- Real estate proves high-ticket sales.
- Med spa or clinic proves appointment booking and safety guardrails.

After that:

- Dental.
- Gym.
- Wellness.
- Education.

## Milestone 1 - Core Lead Database

Build:

- tenants.
- users.
- leads.
- lead_memory.
- messages.
- events.
- webhook_deliveries.

Acceptance criteria:

- New lead can be created.
- Existing lead can be deduplicated by phone and tenant.
- Lead has status, score, and source.
- Lead memory can store JSON and summary.
- Every inbound event is stored.

## Milestone 2 - WhatsApp Inbound and Outbound

Build:

- WhatsApp provider adapter.
- Inbound webhook.
- Outbound message sender.
- Message status storage.
- 24-hour window tracking.
- Template sender.

Acceptance criteria:

- Inbound WhatsApp message creates or updates lead.
- Message appears in dashboard.
- AI or test response can be sent.
- If window is open, normal message is used.
- If window is closed, template is required.
- Opt-out words stop automation.

## Milestone 3 - AI Agent V1

Build:

- Prompt configuration.
- Industry playbook loading.
- LLM provider adapter.
- Intent classification.
- Field extraction.
- Response generation.
- Memory update.
- Structured output parser.

Acceptance criteria:

- AI responds using lead memory.
- AI asks only one or two useful questions.
- AI does not repeat known fields.
- AI produces structured decision JSON.
- AI updates summary after meaningful messages.
- AI can classify lead status.

## Milestone 4 - Catalog and Media

Build:

- Catalog item table.
- Media asset table.
- Catalog search.
- Media send action.
- Recommendation explanation.

Acceptance criteria:

- Admin can add catalog item.
- Admin can attach media.
- AI can recommend matching item.
- AI can send correct brochure or image.
- AI asks conversion question after media.

## Milestone 5 - Booking Engine

Build:

- Booking table.
- Availability model.
- Booking creation.
- Confirmation message.
- Staff notification.
- Booking dashboard.

Acceptance criteria:

- AI can ask for day and time.
- Booking can be created.
- Lead status changes to Booked.
- Staff receives notification.
- User receives confirmation.

## Milestone 6 - Follow-Up Engine

Build:

- Follow-up task table.
- Delay rules.
- No-reply detection.
- Window-close message.
- Nurture or cold classification.

Acceptance criteria:

- No-reply lead gets follow-up.
- Follow-up respects opt-out.
- Follow-up respects WhatsApp window.
- Lead is not followed up if already booked.
- High-score stale lead can queue AI call.

## Milestone 7 - Voice AI Integration

Build:

- Voice provider adapter.
- AI call queue.
- Call trigger workflow.
- Call webhook ingestion.
- Transcript and summary storage.
- Memory update from call.

Acceptance criteria:

- Lead can be queued for AI call.
- Provider call ID is stored.
- Call status updates are received.
- Call summary updates lead memory.
- Call outcome can book, follow up, or escalate.

## Milestone 8 - Dashboard V1

Build:

- Login.
- Lead list.
- Lead profile.
- Conversation timeline.
- AI summary panel.
- Status update.
- Human takeover.
- Bookings view.
- Calls view.
- Integrations status.

Acceptance criteria:

- Team can see new leads.
- Team can see last AI message.
- Team can see next best action.
- Team can assign lead.
- Team can pause or resume AI.
- Team can trigger call.
- Team can mark opt-out.

## Milestone 9 - Human Escalation

Build:

- Escalation rules.
- Escalation table.
- Staff assignment.
- Notification action.
- AI pause option.

Acceptance criteria:

- User asking for human creates escalation.
- High-value lead can create escalation.
- Booking confirmation notifies staff.
- Escalation includes summary and next action.

## Milestone 10 - Compliance and Admin

Build:

- Opt-out registry.
- Audit logs.
- Role permissions.
- Secrets management.
- Prompt versioning.
- Template manager.
- Error dashboard.

Acceptance criteria:

- Admin can view opt-outs.
- Prompt changes are versioned.
- Template IDs are stored.
- Important actions are audited.
- Failed webhooks are visible.
- Secrets are not exposed to frontend.

## MVP Metrics

Track:

- Lead response time.
- AI qualification rate.
- Booking rate.
- Follow-up conversion.
- AI call conversion.
- Human takeover rate.
- Opt-out rate.
- Failed message rate.
- Cost per qualified lead.
- Cost per booking.

## Launch Checklist

- WhatsApp provider connected.
- Voice provider connected.
- LLM provider connected.
- Database connected.
- RLS enabled if using Supabase.
- Templates approved.
- Industry playbook selected.
- Catalog uploaded.
- Staff users invited.
- Business hours configured.
- Opt-out tested.
- Booking tested.
- Human escalation tested.
- Webhook replay tested.

## V2 Features

After MVP:

- Multi-location routing.
- Advanced analytics.
- A/B prompt testing.
- Campaign attribution.
- Web chat widget.
- Payment link collection.
- CRM two-way sync.
- Advanced staff scheduling.
- Multi-language agent.
- Knowledge base ingestion.
- Quality review dashboard.
- Lead source ROI.

## Success Definition

MVP is successful if:

- Businesses can connect WhatsApp.
- Leads appear automatically.
- AI qualifies leads intelligently.
- AI books or follows up.
- AI calls stale high-intent leads.
- Human staff gets clean summaries.
- Managers can see pipeline health.
- The system can be reused across at least two industries with playbook changes.

