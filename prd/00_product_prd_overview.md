# PRD 00 - Inbound AI Lead Conversion App Overview

## Product Name

Working name: AI Lead Advisor Platform.

## Product Thesis

Inbound-heavy businesses do not need a simple chatbot.

They need a lead conversion operating system that can:

- Respond instantly.
- Remember context.
- Qualify leads without sounding like a form.
- Recommend the right offer.
- Push toward booking.
- Trigger calls when chat goes cold.
- Escalate to humans at the right time.
- Keep all teams working from the same lead truth.

The same core product can serve:

- Realtors and real estate agencies.
- Clinics.
- Dental clinics.
- Med spas and aesthetic clinics.
- Gyms and fitness studios.
- Wellness centers.
- Education counselors.
- Local service businesses with high inbound volume.

The domain changes, but the conversion pattern stays stable.

## Main Conversion Event By Industry

| Industry | Primary Conversion Event |
| --- | --- |
| Real estate | Site visit booking |
| Clinic | Appointment booking |
| Dental | Consultation or treatment appointment |
| Med spa | Consultation booking |
| Gym | Trial session or membership consultation |
| Wellness | Consultation, assessment, or session booking |

## Problem

Most inbound leads are lost because:

- Teams reply late.
- WhatsApp messages are scattered across phones.
- Form leads do not reply after the first template.
- Human agents repeat questions already answered.
- Chatbots answer FAQs but do not convert.
- Calls happen without WhatsApp context.
- Managers cannot see lead quality or follow-up status.
- There is no shared memory between chat, call, CRM, and dashboard.

## Product Goal

Build a simple SaaS-style app that helps service teams convert inbound leads using:

- WhatsApp AI chat.
- AI voice calling.
- Shared lead memory.
- Human handoff.
- Simple team dashboard.
- CRM-like lead pipeline.
- Integration connectors.
- Prompt and playbook management.
- Follow-up automation.

## Non-Goal

This product is not:

- A full enterprise CRM replacement in V1.
- A medical diagnosis system.
- A property listing marketplace.
- A campaign blasting tool.
- A generic chatbot builder with no conversion strategy.

The product should stay focused on inbound qualification and booking.

## What Matters Most

The most important parts are:

1. Agent quality.
2. Shared memory.
3. Fast response time.
4. Booking-oriented conversation design.
5. Reliable WhatsApp compliance.
6. Smart follow-up and AI call trigger logic.
7. Human handoff with clean summaries.
8. Dashboard clarity.
9. Security and consent controls.
10. Industry-specific guardrails.

## Why Agent Quality Matters

The AI agent is the front desk, sales assistant, qualifier, and first impression.

A weak bot:

- Asks too many questions.
- Forgets details.
- Gives generic replies.
- Fails to push for booking.
- Sounds robotic.
- Does not know when to escalate.

A strong AI advisor:

- Understands intent.
- Uses memory.
- Asks the next best question.
- Recommends the right next step.
- Handles objections.
- Books the appointment or visit.
- Escalates cleanly.

## Product Principle

Every lead must have one shared profile.

WhatsApp AI, voice AI, dashboard users, workflows, and CRM sync must read and update the same lead record.

No separate memories.

No hidden call context.

No disconnected WhatsApp history.

## Core User Roles

## Business Owner

Needs:

- Lead volume visibility.
- Conversion rate.
- Agent performance.
- Integration setup.
- Team assignment.
- Compliance controls.

## Sales Manager or Clinic Manager

Needs:

- Pipeline view.
- Follow-up queue.
- Booked visits or appointments.
- Hot lead alerts.
- Consultant workload.
- Call and chat summaries.

## Consultant, Salesperson, or Front Desk

Needs:

- Lead context.
- Last message.
- AI summary.
- Next best action.
- Call button.
- Manual reply or takeover.
- Booking calendar.

## Admin or Implementation Partner

Needs:

- Connectors.
- Prompt setup.
- Industry playbooks.
- Database mapping.
- Webhook logs.
- Error monitoring.
- Tenant configuration.

## Core App Modules

1. Lead inbox.
2. Lead profile.
3. AI chat agent.
4. AI voice calling.
5. Shared memory engine.
6. Booking engine.
7. Follow-up scheduler.
8. Project/service catalog.
9. Media and knowledge base.
10. Human handoff.
11. Team dashboard.
12. Integrations hub.
13. Prompt and playbook manager.
14. Compliance and consent center.
15. Analytics and reporting.
16. Error and webhook monitor.

## V1 Scope

V1 should include:

- Multi-tenant account setup.
- WhatsApp inbound webhook.
- WhatsApp outbound messaging with template awareness.
- Lead creation and deduplication.
- Shared lead profile.
- AI response generation.
- AI memory update.
- Lead scoring.
- Lead classification.
- Basic booking flow.
- AI call trigger and call result ingestion.
- Human escalation notification.
- Simple dashboard.
- Integration settings for Supabase, WhatsApp provider, voice provider, and LLM provider.

## V1 Exclusions

V1 can postpone:

- Complex campaign builder.
- Full billing automation.
- Native mobile app.
- Deep enterprise CRM replacement.
- Advanced marketing attribution.
- Multi-language analytics beyond basic support.
- Complex insurance workflows for healthcare.

## App Architecture Direction

The app should use an event-driven architecture.

Examples of events:

- lead.created
- message.inbound.received
- message.outbound.sent
- whatsapp.window.opened
- whatsapp.window.expired
- ai.memory.updated
- booking.requested
- booking.confirmed
- call.queued
- call.completed
- human.escalation.created
- lead.status.changed
- opt_out.detected

This makes the app easier to connect with n8n, Supabase, WhatsApp APIs, voice AI providers, and future CRM systems.

## Recommended Technical Stack

The exact stack can vary, but a practical V1 stack is:

- Frontend: Next.js or similar web framework.
- Database: Supabase Postgres.
- Auth: Supabase Auth or Clerk.
- Realtime dashboard: Supabase Realtime or polling first.
- Workflow automation: n8n.
- WhatsApp: Meta Cloud API, YCloud, 360dialog, Interakt, Gupshup, or another BSP.
- Voice AI: Bolna.ai, Vapi, Retell, Bland, or Twilio-based voice agent.
- LLM: OpenAI, Anthropic, Google, Groq, or provider-agnostic gateway.
- File storage: Supabase Storage or S3-compatible storage.
- Notifications: WhatsApp, email, Slack, Teams, SMS.
- Calendar: Google Calendar, Outlook, Calendly, or internal slot table.

## Best-Practice References

- Meta WhatsApp Business Platform docs: https://developers.facebook.com/documentation/business-messaging/whatsapp/
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Realtime: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- n8n error handling: https://docs.n8n.io/flow-logic/error-handling/
- OpenAI function calling: https://developers.openai.com/api/docs/guides/function-calling
- OpenAI structured outputs: https://developers.openai.com/api/docs/guides/structured-outputs
- Vapi docs: https://docs.vapi.ai/
- Bolna docs: https://www.bolna.ai/docs
- HHS HIPAA Security Rule: https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html
- HHS minimum necessary guidance: https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html

