# PRD 02 - Industry Playbooks and Conversion Logic

## Purpose

The app should serve multiple industries without becoming generic.

The platform core remains the same.

The playbook changes by industry.

Each business account should select an industry playbook during setup.

## Common Lead Lifecycle

All industries follow this lifecycle:

1. Lead enters.
2. Lead is deduplicated.
3. Consent and channel rules are checked.
4. AI engages or template is sent.
5. AI qualifies.
6. AI recommends next step.
7. AI books, follows up, calls, or escalates.
8. Lead status is updated.
9. Team dashboard reflects the current state.

## Common Lead Statuses

- New.
- Engaged.
- Qualified.
- Booked.
- Needs Follow Up.
- Nurture.
- Cold.
- Human Takeover.
- Opt Out.

## Common Classification Logic

## Booked

Use when the primary conversion event is scheduled.

Examples:

- Site visit booked.
- Clinic appointment booked.
- Dental consultation booked.
- Gym trial booked.
- Med spa consultation booked.

## Needs Follow Up

Use when the lead has potential but has not booked.

Examples:

- Asked for details and stopped replying.
- Said they will discuss.
- Asked to call later.
- Shared requirement but did not confirm time.

## Nurture

Use when the lead is relevant but not ready.

Examples:

- Buying next year.
- Treatment later.
- Gym membership after exams.
- Budget mismatch but possible future fit.

## Cold

Use when lead intent is low or unreachable.

Examples:

- No response after WhatsApp and call.
- Wrong fit.
- Invalid contact.
- Very low source quality.

## Opt Out

Use immediately when the user says:

- Stop.
- Unsubscribe.
- Do not message.
- Not interested.
- Wrong number.

## Real Estate Playbook

## Primary Goal

Book a site visit.

## Qualification Fields

- Buy or rent.
- Location.
- Budget.
- BHK.
- Property type.
- Purpose: self-use, investment, rental yield.
- Timeline.
- Loan status.
- Current city.
- Visit availability.

## Catalog Matching

Match by:

- Location.
- Budget.
- BHK.
- Possession.
- Developer.
- Amenities.
- Travel distance.
- Investment potential.
- Inventory availability.

## Conversion CTA Examples

- "Would Saturday or Sunday work for a site visit?"
- "Would you prefer morning or evening?"
- "Should I arrange a visit for this project first?"

## Escalation Triggers

- High budget.
- Negotiation.
- Legal questions.
- Loan complexity.
- Site visit confirmed.
- Angry user.
- Human requested.

## Clinic Playbook

## Primary Goal

Book an appointment with the right doctor, department, or staff member.

## Qualification Fields

- Concern or reason for visit.
- Specialty if known.
- New or existing patient.
- Preferred branch.
- Preferred date and time.
- Urgency.
- Insurance or payment preference if relevant.
- Prior visit reference if relevant.

## Safety Rule

The AI must not diagnose or prescribe.

It can:

- Ask intake questions.
- Suggest appropriate appointment type.
- Share clinic hours.
- Book appointment.
- Escalate urgent or sensitive cases.

## Emergency Handling

If user indicates emergency symptoms or immediate danger:

- Do not continue normal qualification.
- Tell the user to contact local emergency services or go to emergency care.
- Notify staff if configured.

## Conversion CTA Examples

- "Would you like me to check today's appointment slots?"
- "Would morning or evening work better for your consultation?"
- "I can help book a doctor consultation so the team can guide you properly."

## Dental Playbook

## Primary Goal

Book a dental consultation or procedure appointment.

## Qualification Fields

- Concern: pain, cleaning, braces, implant, root canal, whitening, aligners.
- Urgency.
- Pain level if relevant.
- Preferred clinic branch.
- Preferred date and time.
- Existing patient or new patient.
- Previous treatment if user volunteers it.

## Safety Rule

Do not diagnose dental conditions.

Do not prescribe medication.

Do not guarantee treatment timeline.

Escalate severe pain, swelling, bleeding, trauma, or infection-like descriptions.

## Conversion CTA Examples

- "For tooth pain, it is best to have the dentist examine it. Should I check slots for today or tomorrow?"
- "Would you prefer a consultation before deciding on braces or aligners?"

## Med Spa Playbook

## Primary Goal

Book a consultation or assessment.

## Qualification Fields

- Concern: acne, pigmentation, anti-aging, hair removal, body contouring, skin texture.
- Desired outcome.
- Previous treatment history.
- Skin sensitivity if volunteered.
- Preferred branch.
- Preferred date and time.
- Budget comfort if business uses it.

## Safety and Claims Rule

The AI must not:

- Promise permanent or guaranteed results.
- Make unsupported before-after claims.
- Recommend medical treatment as diagnosis.
- Give injection, laser, or medication advice.

The AI can:

- Explain that suitability depends on consultation.
- Share general service categories.
- Book assessment.
- Escalate medical questions.

FTC health product guidance says health-related claims should be truthful, not misleading, and substantiated.

Reference: https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance

## Conversion CTA Examples

- "A consultation will help the specialist check your skin type and recommend suitable options. Would this weekend work?"
- "Would you like an in-clinic assessment or a phone callback first?"

## Gym and Fitness Playbook

## Primary Goal

Book a trial session, consultation, or membership visit.

## Qualification Fields

- Goal: fat loss, muscle gain, strength, general fitness, rehabilitation support.
- Current fitness level.
- Preferred time.
- Branch.
- Interest: personal training, group classes, gym access, transformation program.
- Start timeline.

## Safety Rule

Do not give medical exercise advice for injuries or medical conditions.

Suggest consulting a qualified professional or trainer assessment when needed.

## Conversion CTA Examples

- "A trial session would help the trainer understand your current level. Would morning or evening work?"
- "Would you like to visit the gym today or tomorrow?"

## Industry Configuration

Each tenant should configure:

- Industry.
- Primary conversion event.
- Qualification fields.
- Required fields before booking.
- Escalation rules.
- Allowed media types.
- Offer catalog.
- Staff assignment rules.
- Safety disclaimers.
- Templates.
- Follow-up timing.

## Playbook Storage

Store playbooks as versioned configuration.

Fields:

- playbook_id.
- industry.
- version.
- prompt_rules.
- qualification_schema.
- status_rules.
- escalation_rules.
- booking_rules.
- forbidden_claims.
- template_set.
- active.

## Playbook Versioning

Do not overwrite old playbooks silently.

When prompt or safety rules change:

- Create new version.
- Store activation date.
- Track which leads were handled by which version.
- Allow rollback.

## Cross-Industry Best Practice

The AI should always know:

- Who it represents.
- What the conversion event is.
- What information is already known.
- What information is missing.
- What the next best action is.
- When to stop and hand off.

