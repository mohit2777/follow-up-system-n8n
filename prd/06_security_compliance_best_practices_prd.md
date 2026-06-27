# PRD 06 - Security, Compliance, Consent, and Operational Best Practices

## Purpose

This product handles personal, commercial, and sometimes health-adjacent data.

Security and consent must be designed from the start.

For clinics and med spas, stricter controls are required because sensitive health information may be involved.

## Disclaimer

This document is product guidance, not legal advice.

Each business must confirm local rules for:

- WhatsApp messaging.
- Telemarketing.
- Healthcare privacy.
- Advertising claims.
- Consent.
- Data retention.
- Call recording.

## Core Security Principles

- Least privilege.
- Tenant isolation.
- Secure secret storage.
- Audit every important action.
- Store only what is needed.
- Encrypt sensitive data where possible.
- Separate raw provider payloads from user-facing views.
- Use human escalation for high-risk cases.

## Multi-Tenant Security

Each business account is a tenant.

Every table should include tenant_id where relevant.

Every query should be scoped by tenant_id.

Users should only access leads, messages, calls, bookings, media, templates, and settings for their tenant.

## Supabase RLS

If using Supabase, enable Row Level Security on exposed schemas.

Supabase docs state that RLS must always be enabled on tables stored in an exposed schema.

Reference: https://supabase.com/docs/guides/database/postgres/row-level-security

Recommended policies:

- Tenant users can read only their tenant data.
- Tenant admins can update tenant settings.
- Staff can read assigned leads if configured.
- Service role can run backend workflows.
- Public users cannot read lead data.

## API Keys and Secrets

Store securely:

- WhatsApp tokens.
- Voice provider keys.
- LLM API keys.
- Supabase service role key.
- CRM API keys.
- Calendar tokens.

Do not expose service role keys in frontend code.

Use backend functions or n8n credentials for privileged actions.

## Webhook Security

For every webhook:

- Verify signature if supported.
- Store raw payload.
- Use idempotency key.
- Return fast 200 response after validation.
- Process asynchronously.
- Retry failed events.
- Alert after repeated failures.

## Consent and Opt-Out

The product must support:

- Consent source.
- Consent timestamp.
- Opt-out timestamp.
- Opt-out reason.
- Channel-level opt-out.
- Global opt-out.
- Suppression list.

If user says:

- Stop.
- Unsubscribe.
- Do not message.
- Wrong number.
- Not interested, do not contact.

Then:

- Mark opt-out.
- Stop AI messages.
- Stop AI calls.
- Stop nurture.
- Allow only legally required or user-requested messages.

## WhatsApp Compliance

The app must track:

- 24-hour service window.
- Last inbound WhatsApp time.
- Allowed message type.
- Template required or not.
- Template category.
- Template approval status.

Inside the service window:

- Use normal service messages.

Outside the service window:

- Use approved templates only.

Reference: https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages

## Call Compliance

The app should support:

- Calling consent rules.
- Quiet hours.
- Timezone controls.
- Call attempt limits.
- DNC or suppression list.
- Call recording notice if required.
- Human transfer rules.

## Healthcare and Clinic Safety

For clinics, dental clinics, med spas, and wellness businesses:

The AI must:

- Avoid diagnosis.
- Avoid prescription.
- Avoid treatment guarantees.
- Avoid unsafe medical advice.
- Ask only necessary intake questions.
- Escalate urgent or risky messages.
- Recommend professional consultation.

## HIPAA-Inspired Minimum Necessary Principle

If serving US healthcare or HIPAA-covered customers, HIPAA may apply.

HHS guidance says protected health information should not be used or disclosed when it is not necessary for the purpose.

Reference: https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html

Product implication:

- Do not collect unnecessary health details in chat.
- Do not expose full history to every staff role.
- Share concise summaries for operational needs.
- Restrict sensitive fields.

## HIPAA Security Safeguards

HHS describes administrative, physical, and technical safeguards for protecting electronic protected health information.

Reference: https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html

Product implication:

- Role-based access.
- Audit logs.
- Secure authentication.
- Encryption.
- Vendor review.
- Data retention policy.
- Incident response process.

## Med Spa Advertising Claims

FTC health product guidance says advertising must be truthful, not misleading, and substantiated.

Reference: https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance

Product implication:

- AI should not promise guaranteed results.
- AI should not invent before-after claims.
- AI should not claim medical efficacy unless approved by business policy.
- Use consultation-first language.

## AI Safety Guardrails

Add guardrails for:

- Medical emergencies.
- Self-harm or danger.
- Angry customers.
- Legal questions.
- Pricing disputes.
- Discrimination or protected classes.
- Financial guarantees.
- Unsupported claims.

## Human Handoff Rules

Handoff should trigger when:

- User asks for human.
- AI confidence is low.
- User is angry.
- High-value lead.
- Sensitive health issue.
- Emergency-like message.
- Legal or financial question.
- Booking confirmed.
- Multiple failed automation attempts.

## Audit Logs

Track:

- Who viewed a lead.
- Who changed status.
- AI responses.
- Prompt version used.
- Human takeover.
- Message sends.
- Calls triggered.
- Templates sent.
- Opt-out changes.
- Data export.
- Integration setting changes.

## Data Retention

The app should support retention settings for:

- Messages.
- Call transcripts.
- Call recordings.
- Raw webhooks.
- Audit logs.
- Lead records.

Each tenant should be able to configure retention based on policy and region.

## Observability

Track:

- Webhook failures.
- Provider errors.
- LLM errors.
- Voice call failures.
- Message delivery failures.
- Slow workflows.
- Duplicate events.
- Cost spikes.

## Operational Best Practices

- Test prompts before activating.
- Use staging provider credentials.
- Run webhook replay tests.
- Maintain template approval library.
- Create escalation backup.
- Monitor failed sends daily.
- Review AI summaries weekly.
- Audit opt-outs.
- Keep provider adapters replaceable.

## Production Readiness Checklist

- RLS enabled.
- Webhook verification enabled.
- Secrets not exposed.
- Opt-out tested.
- 24-hour window logic tested.
- Template fallback tested.
- Human handoff tested.
- AI call trigger tested.
- Call result ingestion tested.
- Booking confirmation tested.
- Error workflow tested.
- Audit log enabled.

