# PRD 08 - Production Dashboard Detail Spec

## Purpose

This dashboard is the operating desk for the AI lead handling system.

It must help real estate teams, clinics, dental clinics, gyms, and med spas answer one question quickly:

What needs human attention now, what is already being handled by AI, and what should happen next?

The dashboard is not a generic CRM. It is a shared control surface for WhatsApp AI, voice AI, consultants, catalog data, bookings, follow-ups, and handoff.

## Design Principles

- Show work to be done first.
- Keep pages focused. Do not dump every module into one screen.
- The same lead record powers WhatsApp, voice calls, bookings, follow-ups, and human notes.
- Every button should either read from Supabase, write to Supabase, or trigger a known n8n workflow.
- The browser must not call WhatsApp, Bolna, OpenAI, YCloud, or Supabase service-role APIs directly.
- Provider API calls should go through server-side dashboard routes or n8n webhooks.
- Every destructive or high-impact action should create an `audit_logs` row.

## Primary Users

- Owner or admin: configures integrations, playbooks, templates, users, and permissions.
- Sales or front desk manager: watches queues, assigns leads, resolves escalations, and reviews AI performance.
- Consultant: handles assigned leads, confirms appointments, and updates lead notes.
- Marketing operator: reviews sources, campaigns, catalog, media, and template performance.

## Global Data Model

The dashboard should read from these Supabase tables:

- `leads`: lead identity, status, score, source, assignment, AI state, WhatsApp window.
- `lead_memory`: shared AI summary, structured requirements, objections, recommendation, confidence.
- `conversations`: channel-level conversation container.
- `messages`: inbound and outbound WhatsApp messages, template sends, media sends.
- `calls`: Bolna or voice AI call queue, status, transcript, summary, extracted fields.
- `bookings`: site visits, appointments, trials, consultations.
- `catalog_items`: projects, services, treatments, plans, branches, doctors, trainers.
- `media_assets`: approved brochures, images, maps, floor plans, videos, PDFs, price sheets.
- `follow_up_tasks`: pending and completed follow-up jobs.
- `escalations`: human handoff queue.
- `templates`: WhatsApp templates and approved message templates.
- `provider_connections`: provider status and non-secret settings.
- `events`: normalized system events.
- `audit_logs`: human and system changes.

## Global Actions And Wiring

All dashboard actions should call a server-side route first, then the route calls n8n or Supabase.

Recommended route shape:

- `POST /api/actions/send-whatsapp`
- `POST /api/actions/send-template`
- `POST /api/actions/send-media`
- `POST /api/actions/trigger-call`
- `POST /api/actions/book-appointment`
- `POST /api/actions/update-lead`
- `POST /api/actions/assign-lead`
- `POST /api/actions/pause-ai`
- `POST /api/actions/resume-ai`
- `POST /api/actions/escalate`
- `POST /api/actions/resolve-escalation`
- `POST /api/actions/create-follow-up`
- `POST /api/actions/update-catalog-item`
- `POST /api/actions/update-media-approval`

Server-side action routes should:

- Validate user session and tenant access.
- Validate payload shape.
- Write deterministic changes to Supabase where appropriate.
- Trigger n8n workflow webhooks for provider actions.
- Record `audit_logs`.
- Return a small result object with `ok`, `message`, and changed entity ids.

Never expose:

- Supabase service role key.
- n8n API key.
- n8n internal workflow token.
- YCloud or Meta token.
- Bolna API key.
- LLM provider keys.

## Navigation

Use a persistent left navigation on desktop and a compact top or drawer navigation on mobile.

Primary pages:

- Overview
- Leads
- Conversations
- Bookings
- Catalog
- Media
- AI Calls
- Human Handoff
- Follow-ups
- Analytics
- Settings

Each page should have a clear page title, tenant selector if multi-tenant is enabled, search where needed, and a compact action bar.

## Page 1 - Overview

### Purpose

The first screen should show the day's operational state.

### Cards

New Leads Today:

- Reads `leads.created_at >= today`.
- Shows count and source split.
- Click opens Leads filtered by `New`.

Hot Leads:

- Reads `leads.score >= 75` and status not `Booked`, `Lost`, or `Opt Out`.
- Shows count and highest-value lead preview.
- Click opens Leads filtered by Hot.

Needs Follow-up:

- Reads `follow_up_tasks.status = open` and `due_at <= now`.
- Shows overdue count.
- Click opens Follow-ups due queue.

Booked Visits:

- Reads `bookings.starts_at` for today and next 7 days.
- Shows confirmed and tentative count.
- Click opens Bookings calendar/list.

AI Calls Queued:

- Reads `calls.status in ('queued','scheduled')`.
- Shows oldest queued call age.
- Click opens AI Calls queue.

Human Handoff:

- Reads `escalations.status = open`.
- Shows high priority count.
- Click opens Human Handoff.

WhatsApp Window Open:

- Reads `leads.whatsapp_window_status = open` or `whatsapp_window_expires_at > now`.
- Shows count where reply can be sent without template.
- Click opens Leads filtered by open window.

Failed Workflows:

- Reads `events.status = failed` or `webhook_deliveries.status = failed`.
- Shows last failure.
- Click opens Settings > System Logs.

### Sections

Priority Queue:

- List top 5 leads sorted by urgency.
- Urgency formula: open escalation, overdue follow-up, hot score, open WhatsApp window, booked appointment soon.
- Buttons: Open, Assign, Send WhatsApp, Trigger Call.

AI Activity Feed:

- Reads latest `events`, `messages`, `calls`, and `bookings`.
- Shows what the AI did in the last few hours.
- Buttons: View Lead, View Conversation.

Pipeline Snapshot:

- Counts statuses: New, Engaged, Needs Follow Up, Booked, Nurture, Cold, Opt Out, Human Takeover.
- Click a status to open Leads with that status.

## Page 2 - Leads

### Purpose

The lead workbench for filtering, assigning, and taking action.

### Filters

- Status
- Source
- Campaign
- Assigned user
- Score range
- WhatsApp window open or closed
- AI paused or active
- Follow-up due
- Has booking
- Has call outcome
- Opt-out state

### Lead List Card

Each row/card shows:

- Lead name and phone.
- Source and campaign.
- Status badge.
- Score badge.
- Last message or last summary.
- Last activity time.
- WhatsApp window timer.
- Assigned consultant.
- Next best action.
- Booking status.

### Buttons

Open:

- Opens Lead Detail.

Assign:

- Updates `leads.assigned_user_id`.
- Writes `audit_logs`.
- Optional n8n notification to assigned consultant.

Send WhatsApp:

- Opens message composer.
- If WhatsApp window is open, sends free-form message through WhatsApp sender workflow.
- If window is closed, forces template picker.

Trigger AI Call:

- Calls n8n workflow `09_internal_bolna_call_trigger`.
- Sends `tenant_id`, `lead_id`, phone, lead summary, and latest conversation context.
- Creates or updates `calls` row.

Book Visit:

- Opens booking panel.
- On confirm, calls booking action and n8n workflow `07_internal_booking_create`.

Pause AI:

- Sets `leads.ai_paused = true`.
- Writes audit log.
- WhatsApp and follow-up workflows should respect this flag.

Resume AI:

- Sets `leads.ai_paused = false`.
- Writes audit log.

Mark Opt-out:

- Sets `leads.opt_out = true`, `status = Opt Out`, `ai_paused = true`.
- Cancels open follow-up tasks.
- Writes audit log.

## Page 3 - Lead Detail

### Purpose

One complete lead memory, timeline, and control panel.

### Header

Shows name, phone, source, status, score, assigned user, last activity, and WhatsApp window timer.

Header buttons:

- Send WhatsApp
- Send Template
- Trigger AI Call
- Book Appointment
- Escalate
- Pause or Resume AI
- Assign

### AI Summary Card

Reads `lead_memory`.

Fields:

- Requirement or need.
- Budget or price comfort.
- Location, service interest, or branch.
- Timeline.
- Objections.
- Recommended catalog item.
- Last recommendation.
- Next best action.
- Confidence.

Button: Edit Summary

- Opens guided form.
- Updates `lead_memory`.
- Writes audit log.
- Should be used when a human corrects AI memory.

### Structured Qualification Card

Shows vertical-specific fields.

Real estate:

- BHK, budget, preferred location, buying timeline, site visit preference, project interest.

Clinic or dental:

- Concern, service, urgency, preferred branch, preferred doctor, appointment preference.

Gym:

- Goal, membership interest, preferred branch, trial preference, time slot.

Med spa:

- Concern, treatment interest, skin or body goal, consultation preference, branch.

Button: Save Qualification

- Updates `lead_memory.structured_json`.
- Optionally updates `leads.next_best_action`.

### Conversation Timeline

Reads `messages`, `calls`, `bookings`, `events`, and `audit_logs`.

Timeline item types:

- Inbound WhatsApp message.
- Outbound WhatsApp message.
- Template sent.
- Media sent.
- AI decision.
- Lead memory updated.
- Follow-up scheduled.
- AI call triggered.
- Call completed.
- Human takeover.
- Booking confirmed.
- Status changed.

Buttons per item:

- View raw event for admins.
- Copy message.
- Retry failed send.

### Media Sent Card

Reads `messages.media_asset_id` joined to `media_assets`.

Buttons:

- Send More Media.
- Open Asset.
- Mark asset issue.

### Booking Card

Reads latest `bookings`.

Buttons:

- Confirm
- Reschedule
- Cancel
- Mark Completed
- Mark No-show
- Notify Consultant

All booking actions update `bookings`, write audit log, and can trigger WhatsApp confirmation through n8n.

### Call History Card

Reads `calls`.

Shows status, duration, summary, transcript, recording URL, extracted fields, and next action.

Buttons:

- Trigger New Call.
- View Transcript.
- Create Follow-up From Call.
- Book From Call Outcome.

## Page 4 - Conversations

### Purpose

A WhatsApp-first inbox for human takeover and message review.

### Layout

- Left: conversation list.
- Center: message thread.
- Right: lead memory and actions.

### Conversation List

Filters:

- All open.
- AI active.
- Human takeover.
- Unread.
- Window closing soon.
- Booked.
- Opt-out.

Each row shows lead name, last message, unread count, status, and window timer.

### Message Composer

Buttons:

- Send Text.
- Send Template.
- Send Media.
- Book Visit.
- Escalate.
- Pause AI.

Logic:

- If free-form window is open, allow text send.
- If window is closed, disable free-form send and show Template required.
- If lead is opt-out, disable all outbound sends except internal note.
- If AI is paused, show human control state.

### AI Suggestion Panel

Shows next best reply generated by the advisor only if stored by backend or requested through a safe server route.

Buttons:

- Use Reply.
- Edit.
- Reject.

Reject should write feedback event for prompt improvement.

## Page 5 - Bookings

### Purpose

Manage site visits, consultations, trials, and appointments.

### Cards

Today:

- Reads `bookings.starts_at` for today.
- Groups by status and assigned user.

Upcoming:

- Reads next 7 to 14 days.

Needs Confirmation:

- Reads `bookings.status in ('tentative','booked')` where `confirmation_sent = false`.

No-show Risk:

- Reads bookings where lead is cold, did not respond, or reminder not sent.

### Booking List

Columns:

- Date and time.
- Lead.
- Phone.
- Catalog item or service.
- Location or branch.
- Assigned staff.
- Status.
- Reminder status.

### Buttons

Confirm:

- Updates status to confirmed.
- Calls WhatsApp sender for confirmation.

Reschedule:

- Opens date/time picker.
- Updates booking.
- Sends reschedule confirmation.

Cancel:

- Updates status to cancelled.
- Creates follow-up task if appropriate.

Completed:

- Updates status to completed.
- Updates lead status or next action.

No-show:

- Updates status to no-show.
- Creates follow-up task.

## Page 6 - Catalog

### Purpose

Control the approved project, service, treatment, or plan data the AI can recommend.

### Catalog Cards

Each item shows:

- Name.
- Type.
- Industry.
- Location or branch.
- Price text.
- Status active or inactive.
- Priority.
- Media count.
- Last updated.

### Buttons

Add Item:

- Creates `catalog_items`.

Edit:

- Updates description, attributes, price text, location, priority, and active state.

Deactivate:

- Sets `active = false`.
- AI catalog search should stop recommending it.

View Matching Leads:

- Opens Leads filtered by interest or recommendation.

Attach Media:

- Opens Media page filtered to the item.

### Vertical Attribute Examples

Real estate:

- BHK, carpet area, possession, amenities, developer, price band, micro-market.

Clinic:

- Department, doctor, branch, consultation duration, preparation notes.

Dental:

- Treatment type, sitting count, price band, eligibility notes.

Gym:

- Plan type, branch, classes, trainer availability, trial slots.

Med spa:

- Treatment type, concern, session count, downtime, contraindication notes.

## Page 7 - Media

### Purpose

Approved media is the only media the AI should send.

### Media Asset Card

Shows:

- Thumbnail or file type.
- Title.
- Asset type.
- Catalog item.
- Language.
- Approval status.
- Channel allowed.
- Expiry.
- URL.

### Buttons

Upload:

- Uploads file to storage through server route.
- Creates `media_assets`.

Approve:

- Sets `approval_status = approved`.
- AI media lookup can use it.

Archive:

- Sets `approval_status = archived` or inactive equivalent.

Send Test:

- Sends selected media to an internal test WhatsApp number through WhatsApp sender.

Copy URL:

- Copies public or signed URL depending on storage policy.

### Rules

- AI can only send media where `approval_status = approved`.
- AI can only send media where `channel_allowed` includes `whatsapp`.
- Expired media should not be sent.
- Price sheets should have expiry dates.

## Page 8 - AI Calls

### Purpose

Manage Bolna/Vapi-style AI calling tied to the same lead memory.

### Cards

Queued Calls:

- Reads `calls.status = queued`.

In Progress:

- Reads `calls.status = in_progress`.

Completed Today:

- Reads completed calls today.

Needs Human Review:

- Reads calls where extracted intent is high stake, transfer requested, booking created, or confidence low.

### Call List

Columns:

- Lead.
- Phone.
- Provider.
- Status.
- Created time.
- Last outcome.
- Extracted intent.
- Next action.

### Buttons

Trigger Call:

- Calls `09_internal_bolna_call_trigger`.
- Includes lead summary, conversation context, recommended projects, and allowed booking tool endpoint details.

Retry:

- Creates a new call attempt if policy allows.

Open Transcript:

- Opens call detail drawer.

Book From Call:

- Uses extracted preferred slot and catalog item to create booking.

Escalate:

- Creates `escalations` row and notifies consultant.

Transfer Settings:

- Admin-only shortcut to voice provider settings docs.

### Call Detail Drawer

Shows:

- Transcript.
- Recording.
- Summary.
- Extracted fields.
- Tool calls made by voice agent, if provider returns them.
- Booking result.
- Transfer result.

## Page 9 - Human Handoff

### Purpose

Make sure high-stakes or stuck conversations reach a human fast.

### Queue Card

Each item shows:

- Lead.
- Reason.
- Priority.
- Channel.
- Last AI summary.
- Time waiting.
- Assigned user.

### Buttons

Accept:

- Assigns current user.
- Sets escalation status to in progress.
- Pauses AI for lead.

Resolve:

- Sets escalation status to resolved.
- Allows optional resume AI.

Reassign:

- Updates assigned consultant.

Send Human Intro:

- Sends WhatsApp message that a consultant is taking over.

Trigger Call:

- Starts AI call or human callback task depending on rule.

## Page 10 - Follow-ups

### Purpose

Control no-reply, nurture, and post-call follow-up work.

### Cards

Due Now:

- Reads open tasks due now or overdue.

Upcoming:

- Reads open tasks due later.

Failed Attempts:

- Reads tasks with failed execution events.

Nurture:

- Reads long-term tasks.

### Task Row

Shows:

- Lead.
- Task type.
- Due time.
- Attempt count.
- Payload summary.
- Related source: WhatsApp, web form, call, booking, no-show.

### Buttons

Run Now:

- Triggers the relevant n8n follow-up workflow.

Skip:

- Sets task status to skipped.

Reschedule:

- Updates `due_at`.

Assign Human:

- Creates handoff or updates lead assignment.

## Page 11 - Analytics

### Purpose

Show enough performance data to manage the system without becoming a BI tool.

### Cards

- Leads by source.
- First response time.
- Qualification rate.
- Booking rate.
- AI call conversion.
- Human takeover rate.
- Opt-out rate.
- Missed leads.
- Consultant performance.
- Catalog item conversion.

### Wiring

V1 can calculate from Supabase tables.

Later versions can add materialized views for:

- Daily lead funnel.
- Message response times.
- Source performance.
- Booking attendance.
- AI call outcomes.

## Page 12 - Settings

### Purpose

Configure the operating system safely.

### Sections

Users And Roles:

- Manage users, roles, assignments, and active state.

Integrations:

- Supabase, WhatsApp provider, voice provider, LLM provider, calendar, notifications.
- Shows connected state from `provider_connections`.
- Buttons: Test, View Logs, Edit Non-secret Settings.

WhatsApp Templates:

- Reads `templates`.
- Buttons: Add, Edit, Disable, Send Test.

AI Playbooks:

- Guided controls for personality, qualification questions, escalation rules, forbidden claims, CTA style, follow-up tone, and prompt version.
- Admin only.
- Raw prompt can be shown in advanced mode only.

Follow-up Rules:

- Delay settings, max attempts, quiet hours, business hours, call trigger delay.

System Logs:

- Reads `events`, `webhook_deliveries`, and `audit_logs`.
- Buttons: Retry safe event, Open Entity, Copy Payload.

## Dashboard V1 Implementation Scope

V1 should include:

- Overview page.
- Leads page with lead detail panel.
- Conversations page.
- Bookings page.
- Catalog page.
- Media page.
- AI Calls page.
- Human Handoff page.
- Follow-ups page.
- Analytics page.
- Settings page.

For the first UI build, use demo data that matches the ThinkBig demo seed.

For production wiring, replace demo data with:

- Server-side Supabase reads.
- Server-side action routes.
- n8n webhook calls from action routes.
- Authentication and tenant authorization.

## Production Acceptance Criteria

- A user can identify urgent leads within 10 seconds.
- A user can open a lead and see WhatsApp, call, booking, memory, and follow-up context together.
- A user can send WhatsApp only through safe window/template rules.
- A user can trigger an AI call with the same lead summary used by WhatsApp AI.
- A user can book, confirm, reschedule, cancel, complete, and mark no-show.
- The AI cannot send unapproved media from the dashboard.
- Human handoff pauses AI and creates a visible queue item.
- Every action writes an audit trail.
- Secrets stay server-side.
