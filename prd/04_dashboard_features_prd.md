# PRD 04 - Dashboard and App Features

## Purpose

The dashboard should be simple enough for real estate teams, clinics, med spas, dental clinics, and gyms to use daily.

It should not feel like a complex CRM.

It should feel like an AI-powered lead desk.

## Dashboard Design Principle

The user should know in 10 seconds:

- Who needs attention.
- Who is booked.
- Who is hot.
- Who stopped replying.
- What the AI did.
- What the human should do next.

## Main Navigation

Recommended sections:

- Inbox.
- Leads.
- Bookings.
- Calls.
- Catalog.
- AI Agents.
- Templates.
- Follow-ups.
- Analytics.
- Integrations.
- Settings.

## Home Dashboard

Show:

- New leads today.
- Booked visits or appointments.
- Hot leads.
- Needs follow-up.
- AI calls pending.
- Human takeover queue.
- Opt-outs.
- Failed workflows.

## Lead Inbox

The inbox should combine:

- WhatsApp messages.
- Web form leads.
- AI call outcomes.
- Human notes.
- Escalation alerts.

Filters:

- New.
- Hot.
- Needs Follow Up.
- Booked.
- Human Takeover.
- Nurture.
- Cold.
- Opt Out.
- Unassigned.

## Lead Card

Each lead card should show:

- Name.
- Phone.
- Source.
- Industry.
- Status.
- Score.
- Last message.
- Last activity time.
- Assigned user.
- Next best action.
- Booking status.

## Lead Profile

A lead profile should include:

- Contact details.
- Source and campaign.
- Conversation timeline.
- AI summary.
- Structured memory.
- Score history.
- Recommended offer.
- Media sent.
- Call history.
- Follow-up schedule.
- Booking details.
- Human notes.
- Consent and opt-out state.

## Conversation Timeline

Timeline events:

- Inbound WhatsApp message.
- Outbound WhatsApp message.
- Template sent.
- Media sent.
- AI decision.
- Lead field updated.
- Follow-up scheduled.
- AI call triggered.
- Call completed.
- Human takeover.
- Booking confirmed.
- Status changed.

## AI Summary Panel

The summary panel should show:

- Requirement.
- Budget or price comfort.
- Interest.
- Timeline.
- Objections.
- Last recommendation.
- Next best action.
- Confidence level.

Example:

"Rahul wants a 3 BHK in Andheri, budget around 2Cr, buying in 1-2 months. WhatsApp template sent, no reply. AI call completed and he is open to Saturday afternoon site visit. Next action: confirm 4 PM slot and assign consultant."

## AI Control Panel

Business users should be able to:

- Pause AI for a lead.
- Resume AI.
- Take over conversation.
- Force human handoff.
- Trigger AI call.
- Mark opt-out.
- Change status.
- Add internal note.
- Assign consultant.

## Booking View

Show:

- Upcoming site visits or appointments.
- Date.
- Time.
- Lead.
- Assigned staff.
- Location or branch.
- Status: confirmed, tentative, cancelled, completed, no-show.
- Reminder status.

Actions:

- Confirm.
- Reschedule.
- Cancel.
- Mark completed.
- Mark no-show.
- Notify staff.

## Calls View

Show:

- Queued calls.
- In-progress calls.
- Completed calls.
- No-answer calls.
- Failed calls.
- Call summaries.
- Transcripts.
- Recordings if available.
- Extracted fields.
- Next action.

## Catalog Module

The catalog powers recommendations.

For real estate:

- Projects.
- Units.
- BHK.
- Pricing.
- Location.
- Possession.
- Brochures.
- Floor plans.
- Videos.

For clinics:

- Services.
- Doctors.
- Departments.
- Branches.
- Consultation types.
- Pricing if public.
- Prep instructions.

For med spas:

- Treatments.
- Concerns.
- Packages.
- Branches.
- Consultation types.
- Before-care and after-care docs if approved.

For gyms:

- Membership plans.
- Trial sessions.
- Trainers.
- Branches.
- Classes.
- Offers.

## Media Library

Users should upload:

- PDFs.
- Images.
- Videos.
- Maps.
- Price sheets.
- Brochures.
- Service sheets.
- FAQs.

Each asset should have:

- Industry.
- Catalog item.
- Language.
- Channel eligibility.
- Expiry date if needed.
- Approval status.

## Prompt and Playbook Manager

Admin users should manage:

- Industry playbook.
- Agent personality.
- Qualification questions.
- Escalation rules.
- Forbidden claims.
- CTA style.
- Follow-up style.
- Human handoff message.
- Prompt version.

Do not expose raw technical prompt complexity to normal business users.

Provide guided fields.

## Template Manager

Support:

- WhatsApp template name.
- Provider template ID.
- Category.
- Language.
- Variables.
- Approval status.
- Example values.
- Use case.
- Opt-out safety.

## Follow-Up Rules

Business users should configure:

- First follow-up delay.
- Second follow-up delay.
- Window-close message.
- Call trigger delay.
- Nurture delay.
- Max attempts.
- Quiet hours.
- Business hours.

## Analytics

Show:

- Leads by source.
- First response time.
- Qualification rate.
- Booking rate.
- Follow-up conversion.
- AI call conversion.
- Human takeover rate.
- Opt-out rate.
- Missed leads.
- Lead score distribution.
- Consultant performance.

## Integrations Page

Show cards for:

- Supabase.
- WhatsApp provider.
- Voice AI provider.
- LLM provider.
- Calendar.
- CRM.
- Notifications.
- Web forms.

Each card should show:

- Connected or disconnected.
- Last successful event.
- Last error.
- API usage.
- Test button.
- Logs.

## Minimal MVP UI

If building lean, V1 dashboard can include only:

- Inbox.
- Lead profile.
- Bookings.
- Calls.
- Catalog.
- AI settings.
- Integrations.
- Analytics summary.

## Dashboard Best Practice

Keep the dashboard operational.

Avoid making it a marketing landing page.

The first screen should show work to be done.

