# Real Estate AI Lead System - Main Logic

This document defines the main logic of the complete end-to-end AI lead handling system for a real estate agency using WhatsApp AI, web form intake, follow-up automation, AI calling, human escalation, and shared lead memory.

The system is designed for inbound-heavy real estate businesses where leads come from WhatsApp, web forms, ads, CRM imports, missed calls, or other sources.

## Core Objective

The system's job is not only to reply to leads.

Its job is to move every inbound real estate lead toward the next best conversion step:

1. Understand the lead.
2. Qualify the lead.
3. Match them with suitable projects or properties.
4. Push toward a site visit.
5. Follow up intelligently if they do not respond.
6. Escalate to a human when the deal is high-value, sensitive, or beyond automation.
7. Keep WhatsApp AI and Calling AI working from the same lead summary.

Example:

A lead asks on WhatsApp: "Price for 2 BHK in Wakad?"

The system should not simply answer the price. It should understand the requirement, check matching projects, ask about budget and timeline if needed, send relevant project details, and guide the lead toward a site visit.

## Lead Entry Logic

Leads can enter from three main paths.

## 1. Inbound WhatsApp Lead

When the user messages the agency first on WhatsApp:

- The WhatsApp 24-hour customer service window opens.
- The AI agent can freely reply inside this window.
- The agent starts qualification immediately.
- The conversation is saved into the lead profile.
- The system updates the shared lead summary after meaningful interaction.

Example:

User: "Hi, I want details for 3 BHK flats in Baner."

AI:
"Sure, I can help. Are you looking for a 3 BHK for self-use or investment?"

## 2. Web Form, Landing Page, or Ad Lead

When the lead comes from a web form, landing page, Facebook lead form, Google ad form, or similar source:

- The lead is created or updated in the database.
- Since the lead has not messaged first on WhatsApp, the system sends an approved WhatsApp template message.
- The template message should gently invite the user to reply.
- If the user replies, the WhatsApp 24-hour customer service window opens.
- The WhatsApp AI agent then takes over the conversation.

Example template:

"Hi {{name}}, we received your enquiry for {{project_or_location}}. Would you like me to share available options and site visit slots?"

If the user replies:

User: "Yes, send details."

AI:
"Sure. Are you looking for a 2 BHK or 3 BHK, and what budget range should I keep in mind?"

## 3. Other Lead Sources

Other sources may include:

- CRM import
- Manual upload
- Missed call
- Partner lead
- Walk-in record
- Referral
- Offline event

For these leads:

- Create or update the lead profile.
- Check if WhatsApp outreach is allowed.
- Send approved WhatsApp template if permitted.
- Wait for user reply.
- If there is no WhatsApp response, trigger AI calling based on score and follow-up rules.

Example:

A partner uploads a lead with name, phone, preferred area, and budget.

The system sends a WhatsApp template:

"Hi Rahul, we received your property requirement for a 2 BHK near Andheri. Would you like available options on WhatsApp?"

If Rahul does not reply, the AI call workflow can be triggered later.

## Single Shared Lead Record

Every lead should have one master lead profile used by all workflows.

This profile is the single source of truth for:

- WhatsApp AI
- Calling AI
- Human consultant
- CRM
- Follow-up scheduler
- Lead scoring workflow
- Site visit booking workflow

## Lead Profile Fields

The shared lead record should store:

- Name
- Phone number
- Source
- Current status
- WhatsApp window status
- Last inbound message time
- Last outbound message time
- Budget
- Preferred location
- Property type
- BHK requirement
- Purpose: investment, self-use, rental yield, or resale
- Buying timeline
- Financing status
- Project or property interest
- Site visit status
- Assigned consultant
- Conversation summary
- Last AI recommendation
- Objections
- Lead score
- Next best action
- Follow-up due time
- Opt-out status

Example lead profile:

```json
{
  "name": "Priya Sharma",
  "phone": "+919876543210",
  "source": "WhatsApp inbound",
  "status": "Needs Follow Up",
  "preferred_location": "Wakad",
  "budget": "85L-1Cr",
  "bhk": "2 BHK",
  "purpose": "Self-use",
  "timeline": "2-3 months",
  "site_visit_status": "Not booked",
  "lead_score": 72,
  "next_best_action": "Offer weekend site visit slots",
  "conversation_summary": "Priya is looking for a 2 BHK in Wakad for self-use, budget around 85L-1Cr. Interested in Project A after brochure. Asked about possession and amenities. No site visit booked yet."
}
```

The key principle:

WhatsApp AI and Calling AI do not maintain separate memories. They both read and update the same lead summary.

## WhatsApp AI Agent Logic

The WhatsApp AI agent behaves like a proactive real estate advisor, not a passive FAQ bot.

Its main goals are:

1. Welcome the lead naturally.
2. Understand the requirement.
3. Qualify buying intent.
4. Recommend relevant projects or properties.
5. Handle objections.
6. Push toward site visit.
7. Book the visit or escalate to a consultant.

The agent should always move the conversation toward a useful next step.

## Stage 1: Identify Intent

The agent detects why the lead messaged.

Possible intents:

- Interested in a specific project
- Wants price
- Wants location details
- Wants brochure, photos, or videos
- Wants site visit
- General property search
- Investment inquiry
- Rental yield inquiry
- Loan or payment inquiry
- Complaint or support request
- Unrelated message

If the message is unclear, the agent asks a simple clarifying question.

Example:

User: "Need details."

AI:
"Sure, I can help. Are you looking for a home for self-use or as an investment?"

Example:

User: "Price?"

AI:
"Sure. Is this for the 2 BHK option in Wakad, or are you checking multiple options?"

## Stage 2: Qualification

The agent collects only what is needed to move the lead forward.

Important qualification fields:

- Preferred location
- Budget range
- BHK or property type
- Buying timeline
- Purpose
- Current city
- Loan or cash readiness
- Site visit availability

The agent should avoid interrogating the lead. It should ask one or two questions at a time.

Good example:

AI:
"Got it. For Andheri, are you looking around 1 Cr, 1.5 Cr, or higher?"

Then:

"And if the options match, would you be open to visiting this weekend?"

Bad example:

"Please provide your location, budget, BHK, timeline, loan status, occupation, current address, visit date, family size, and investment purpose."

The system should feel like a helpful advisor, not a form.

## Stage 3: Project Matching

Once enough data is available, the system searches the project or property database.

Matching factors:

- Location
- Budget
- Property type
- BHK
- Possession timeline
- Amenities
- Investment potential
- Developer credibility
- Lead's stated preference
- Availability

The agent then sends:

- Short project recommendation
- Price range
- Why it matches
- Brochure, images, video, map, or floor plan if relevant
- Site visit call to action

Example:

AI:
"Based on your budget and interest in 2 BHK near Wakad, I would suggest Project A and Project B. Project A is better for self-use because it is closer to schools and daily conveniences, while Project B has stronger rental demand. Would you like me to schedule a site visit for tomorrow or Sunday?"

## Stage 4: Media Sending Logic

The agent can send media from the project database, but only when useful.

Media types:

- Brochure PDF
- Floor plan
- Location map
- Project photos
- Walkthrough video
- Price sheet
- Inventory snapshot

Rules:

- If the user asks for brochure, send brochure.
- If the user asks about layout, send floor plan.
- If the user asks about location, send map or location highlight.
- If the user is qualified and interested, send curated media.
- Do not spam all files at once.
- After sending media, always ask a conversion question.

Example:

User: "Send floor plan."

AI:
"I have shared the 2 BHK floor plan. This layout is available in your range. Would you prefer a weekday or weekend site visit?"

Example:

User: "Send brochure and video."

AI:
"Sharing the brochure and walkthrough video now. This project fits your 1Cr range and is ready for visits this week. Should I check a Saturday or Sunday slot for you?"

## Stage 5: Site Visit Push

The primary conversion event is site visit booking.

The AI should push toward site visit when:

- Budget roughly matches.
- Location matches.
- User shows interest.
- User asks for price.
- User asks for availability.
- User asks for brochure.
- User asks for possession.
- User says "send details."
- User asks "is this available?"

The site visit booking flow:

1. Ask preferred day.
2. Ask preferred time slot.
3. Confirm project or location.
4. Confirm number of visitors if needed.
5. Save booking.
6. Notify consultant.
7. Send confirmation to lead.

Example:

AI:
"Perfect. I can arrange a visit for Saturday. Would 11 AM or 4 PM work better?"

After user confirms:

AI:
"Done, your site visit for Project A is scheduled for Saturday at 4 PM. Our consultant will assist you at the site. I will also share the location shortly."

## Lead Classification Logic

The system continuously classifies the lead based on conversation, behavior, fit, and booking status.

## Booked

Use this status when:

- Site visit is booked.
- Appointment is confirmed.
- Consultant is notified.
- Calendar or CRM is updated.

Example:

Lead says:
"Sunday 12 PM works."

System action:

- Book visit.
- Mark lead as Booked.
- Notify consultant.
- Send confirmation message.

## Needs Follow Up

Use this status when:

- Lead is interested but has not booked.
- Lead asked for details but stopped replying.
- Lead said "later", "call me", "will check", or "send details."
- Lead has valid requirement and potential.

Example:

Lead says:
"Looks good, I will discuss with family."

System action:

- Mark as Needs Follow Up.
- Schedule follow-up.
- Set next best action: ask for weekend visit slot.

## Nurture

Use this status when:

- Lead has a long buying timeline.
- Lead is not ready now.
- Budget mismatch exists but future potential is possible.
- Lead is casually browsing.
- Lead wants updates.
- Lead is interested in investment but not urgent.

Example:

Lead says:
"I am only checking for next year."

System action:

- Mark as Nurture.
- Add to long-term follow-up sequence.
- Send occasional project updates only if permitted.

## Cold

Use this status when:

- Lead has very low intent.
- Lead is invalid or a poor fit.
- Lead gives no meaningful response after repeated attempts.
- Budget is impossible for available inventory.
- Lead is not reachable after WhatsApp follow-up and AI call.

Example:

Lead never replies to template, does not answer call, and has low source quality.

System action:

- Mark as Cold.
- Stop aggressive follow-up.
- Keep only for low-frequency reactivation if allowed.

## Opt Out

Use this status when:

- User says stop.
- User says unsubscribe.
- User says not interested.
- User says do not message.
- User says wrong number.

System action:

- Mark opt-out immediately.
- Stop all non-essential communication.
- Do not trigger AI calls or nurture messages.

Example:

User:
"Please stop messaging me."

AI:
"Understood. I will stop further messages."

System:

- Set opt_out = true.
- Status = Opt Out.

## WhatsApp 24-Hour Window Logic

For WhatsApp inbound leads:

- When the user sends a message, open or update the 24-hour service window.
- AI can respond freely within this window.
- If inside the window, use normal WhatsApp messages.
- If outside the window, use only approved WhatsApp template messages.

For web form or external leads:

- Send template first.
- If user replies, the service window opens.
- Then AI conversation begins.

If the window is closing soon and the lead is active but not booked:

- AI should try one strong site visit call to action before the window expires.

Example:

AI:
"Before I close this for now, would you like me to reserve a site visit slot for this weekend? You can always reschedule."

## No Reply Logic

If a lead does not reply on WhatsApp and has no site visit booked, the system starts follow-up logic.

Example WhatsApp timing:

1. First follow-up after 30-60 minutes.
2. Second follow-up after 4-6 hours.
3. Final same-window call to action before the 24-hour window closes.
4. If no response and lead is valuable, trigger AI call.
5. If AI call fails or lead asks for a human, notify consultant.
6. If still no response, move to Nurture or Cold depending on score.

Example follow-up:

"Just checking, should I send you the best 2 BHK options in Wakad under 1Cr, or would you prefer to speak with a consultant?"

Final same-window CTA:

"Would you like me to hold a site visit slot for Saturday or Sunday? It is usually easier to shortlist after seeing the actual layout and location."

For web form leads:

1. Send WhatsApp template immediately.
2. Wait for reply.
3. If no reply after defined delay, trigger AI call.
4. Calling AI uses form data and WhatsApp context.
5. If call connects and lead is interested, update shared summary and possibly send WhatsApp confirmation using the correct messaging rule.

## AI Calling Logic

The AI call is triggered when:

- Lead came from a form but did not reply on WhatsApp.
- WhatsApp lead stopped replying before site visit.
- Lead asked for a call.
- High-intent lead needs faster conversion.
- Site visit is pending confirmation.

The Calling AI receives:

- Lead profile
- Source
- Requirement
- WhatsApp conversation summary
- Last user message
- Recommended project
- Objections
- Site visit goal
- Consultant assignment if any

Calling AI goals:

1. Confirm interest.
2. Clarify requirement.
3. Handle basic objections.
4. Push for site visit.
5. Confirm time slot.
6. Update shared lead record.
7. Trigger WhatsApp confirmation if appropriate.
8. Escalate to human if needed.

After the call, Calling AI writes back:

- Call status: answered, not answered, busy, wrong number, or failed
- Call summary
- Updated qualification
- Objections
- Site visit result
- Lead status
- Next follow-up time

Example call context sent to Calling AI:

```json
{
  "lead_name": "Priya Sharma",
  "phone": "+919876543210",
  "source": "Facebook lead form",
  "requirement": "2 BHK in Wakad",
  "budget": "85L-1Cr",
  "whatsapp_summary": "Template sent. No reply yet.",
  "recommended_project": "Project A",
  "goal": "Confirm interest and book site visit for this weekend"
}
```

Example call result:

```json
{
  "call_status": "answered",
  "call_summary": "Priya confirmed she is looking for a 2 BHK in Wakad for self-use. Budget is around 95L. She is available Sunday afternoon.",
  "site_visit_status": "Tentatively confirmed",
  "next_best_action": "Send WhatsApp confirmation for Sunday 4 PM",
  "lead_status": "Booked"
}
```

## Human Escalation Logic

The system should notify a human consultant when:

- Lead has high budget.
- Lead wants negotiation.
- Lead asks complex legal, loan, or commercial questions.
- Lead is angry or dissatisfied.
- Lead asks to speak to a person.
- Lead wants immediate callback.
- Site visit is booked.
- AI detects confusion or low confidence.
- Multiple failed automation attempts happened but lead score is high.

Human notification should include:

- Lead name and phone
- Source
- Requirement
- Budget
- Project interest
- Conversation summary
- Last message
- Suggested next action
- Urgency level

Example consultant notification:

```text
New high-intent lead needs consultant attention.

Name: Priya Sharma
Phone: +919876543210
Source: WhatsApp inbound
Requirement: 2 BHK in Wakad
Budget: 85L-1Cr
Interest: Project A
Status: Needs Follow Up
Last message: "I will discuss with my husband and confirm."
Summary: Priya is looking for self-use, timeline 2-3 months, interested after seeing brochure. No site visit booked yet.
Suggested next action: Call and offer Sunday site visit slot.
Urgency: High
```

The consultant should receive a clean summary first, not a messy raw chat log. Full chat history can remain available separately.

## Lead Scoring Logic

Each lead gets a score based on behavior and fit.

Positive signals:

- Asked for price
- Asked for site visit
- Shared budget
- Has matching budget
- Wants to buy this week or month
- Asked for location
- Asked for floor plan
- Replied quickly
- Answered call
- Requested human callback
- Asked about availability

Negative signals:

- No response
- Budget mismatch
- Long timeline
- Vague browsing
- Wrong number
- Opt-out
- Repeated postponement
- Not reachable

Example score bands:

- 80-100: Hot lead, human priority
- 60-79: Strong follow-up, push site visit
- 40-59: Nurture
- 0-39: Cold unless re-engages

Example:

Lead asks for price, shares budget, asks for floor plan, and says they can visit Sunday.

Score:

- Asked for price: +10
- Shared budget: +15
- Budget matches: +20
- Asked for floor plan: +10
- Visit availability: +25

Total: 80

System action:

- Mark as hot lead.
- Push booking.
- Notify consultant if visit is confirmed or nearly confirmed.

## Shared Summary Logic

After every meaningful WhatsApp message or AI call, the system updates a concise lead summary.

Example summary:

"Priya is looking for a 2 BHK in Wakad for self-use, budget around 85L-1Cr, planning within 2-3 months. Interested in Project A after seeing brochure. Asked about possession and amenities. No site visit booked yet. Best next action: offer Saturday/Sunday visit slots."

This same summary is used by:

- WhatsApp AI
- Calling AI
- Human consultant
- CRM
- Follow-up workflows
- Lead scoring workflow

Rules for summary:

- Keep it short and actionable.
- Include requirement, budget, location, timeline, interest, objections, and next action.
- Update after important messages.
- Do not overwrite useful old context with vague new text.

## End-To-End System Flow

The complete logic works like this:

1. Lead enters from WhatsApp, web form, ad, CRM, missed call, referral, or other source.
2. System creates or updates the lead record.
3. System checks the source.
4. If WhatsApp inbound, AI replies directly inside the service window.
5. If external source, approved WhatsApp template is sent.
6. User response opens the WhatsApp service window.
7. WhatsApp AI qualifies the lead.
8. AI matches projects from the database.
9. AI sends relevant media.
10. AI pushes toward site visit.
11. If site visit is booked, status becomes Booked.
12. Consultant is notified.
13. Confirmation message is sent.
14. If user does not reply, follow-up sequence starts.
15. If still no reply and no booking, AI call is triggered.
16. Calling AI uses the same lead summary and context.
17. Call outcome updates the lead record.
18. Lead is classified as Booked, Needs Follow Up, Nurture, Cold, or Opt Out.
19. Future actions are scheduled based on classification.

## Example Complete Journey 1: WhatsApp Inbound to Site Visit

1. Lead messages on WhatsApp:
   "Hi, I want 2 BHK in Wakad."

2. WhatsApp service window opens.

3. AI replies:
   "Sure, I can help. Is this for self-use or investment?"

4. Lead replies:
   "Self-use. Budget around 90L."

5. AI updates profile:
   - Location: Wakad
   - BHK: 2 BHK
   - Budget: 90L
   - Purpose: Self-use

6. AI searches project database and finds Project A and Project B.

7. AI replies:
   "For your budget, Project A fits better for self-use because it is closer to schools and daily conveniences. I can share the brochure and floor plan. Would you also like to visit this weekend?"

8. Lead says:
   "Send brochure."

9. AI sends brochure.

10. AI follows with:
    "Shared the brochure. The 2 BHK option is available in your range. Would Saturday 11 AM or Sunday 4 PM work better for a site visit?"

11. Lead replies:
    "Sunday 4 PM."

12. System books site visit.

13. Lead status becomes Booked.

14. Consultant is notified.

15. AI sends confirmation:
    "Done, your site visit for Project A is scheduled for Sunday at 4 PM. Our consultant will assist you at the site."

## Example Complete Journey 2: Web Form Lead to AI Call

1. Lead submits form:
   - Name: Rahul
   - Phone: +919999999999
   - Interest: 3 BHK in Andheri
   - Budget: 2Cr

2. System creates lead profile.

3. WhatsApp template is sent:
   "Hi Rahul, we received your enquiry for 3 BHK options in Andheri. Would you like me to share available options and site visit slots?"

4. Rahul does not reply.

5. System waits for the configured delay.

6. Lead score is high because budget and location match inventory.

7. AI call is triggered.

8. Calling AI receives:
   - Lead profile
   - Form data
   - WhatsApp template status
   - No WhatsApp reply
   - Goal: confirm interest and book site visit

9. Rahul answers the call and says he can visit Saturday.

10. Calling AI updates shared lead summary:
    "Rahul is looking for a 3 BHK in Andheri, budget around 2Cr, buying within 1-2 months. He is available Saturday afternoon for a site visit."

11. System books or tentatively holds a site visit.

12. WhatsApp confirmation is sent according to WhatsApp messaging rules.

13. Consultant is notified.

## Example Complete Journey 3: Opt Out

1. System sends template to external lead.

2. User replies:
   "Not interested. Stop messaging."

3. AI replies:
   "Understood. I will stop further messages."

4. System updates:
   - Status: Opt Out
   - opt_out: true
   - Stop follow-up
   - Stop AI call trigger
   - Stop nurture workflow

## Main Workflows To Build Later In n8n

At the architecture stage, this system should be divided into multiple workflows:

1. WhatsApp inbound message handler
2. Web form lead intake
3. WhatsApp template sender
4. AI conversation and qualification workflow
5. Project matching and media sender
6. Site visit booking workflow
7. Follow-up scheduler
8. AI call trigger workflow
9. AI call result handler
10. Human consultant notification workflow
11. Lead summary updater
12. Lead scoring and classification workflow
13. Opt-out and compliance workflow

The main design principle:

Every workflow updates the same lead profile, so the system behaves like one intelligent advisor rather than disconnected automations.
