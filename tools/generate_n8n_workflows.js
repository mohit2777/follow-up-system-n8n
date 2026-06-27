const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const OUT = path.join(__dirname, "..", "n8n_workflows", "importable");

function id() {
  return crypto.randomUUID();
}

function workflow(name, nodes, edges, description) {
  return {
    name,
    nodes,
    pinData: {},
    connections: connections(edges),
    active: false,
    settings: {
      executionOrder: "v1",
      timezone: "Asia/Kolkata",
      saveExecutionProgress: true,
      saveManualExecutions: true,
      callerPolicy: "workflowsFromSameOwner",
    },
    versionId: id(),
    meta: {
      templateCredsSetupCompleted: false,
      description,
    },
    tags: [],
  };
}

function node(name, type, typeVersion, position, parameters = {}, extra = {}) {
  return {
    parameters,
    id: id(),
    name,
    type,
    typeVersion,
    position,
    ...extra,
  };
}

function webhook(name, pathValue, responseMode = "onReceived", position = [0, 0]) {
  return node(name, "n8n-nodes-base.webhook", 2, position, {
    path: pathValue,
    httpMethod: "POST",
    responseMode,
    options: {},
  });
}

function executeWorkflowTrigger(name, values, position = [0, 0]) {
  return node(name, "n8n-nodes-base.executeWorkflowTrigger", 1.1, position, {
    workflowInputs: {
      values,
    },
  }, {
    notes: "Typed input contract for agent toolWorkflow and Execute Workflow callers.",
  });
}

function schedule(name, position = [0, 0]) {
  return node(name, "n8n-nodes-base.scheduleTrigger", 1.2, position, {
    rule: {
      interval: [{ field: "minutes", minutesInterval: 15 }],
    },
  });
}

function errorTrigger(name, position = [0, 0]) {
  return node(name, "n8n-nodes-base.errorTrigger", 1, position, {});
}

function setConfig(vars, position = [240, 0]) {
  return node("Set Config", "n8n-nodes-base.set", 3.4, position, {
    assignments: {
      assignments: Object.entries(vars).map(([name, value]) => ({
        id: id(),
        name,
        value,
        type: typeof value === "number" ? "number" : typeof value === "boolean" ? "boolean" : "string",
      })),
    },
    includeOtherFields: true,
    options: {},
  });
}

function setFields(name, fields, position = [0, 0], includeOtherFields = false) {
  return node(name, "n8n-nodes-base.set", 3.4, position, {
    assignments: {
      assignments: fields.map((field) => ({
        id: id(),
        name: field.name,
        value: field.value,
        type: field.type || "string",
      })),
    },
    includeOtherFields,
    options: {},
  });
}

function code(name, jsCode, position = [0, 0]) {
  return node(name, "n8n-nodes-base.code", 2, position, { jsCode });
}

function respond(name, bodyExpression = "={{ $json }}", codeExpression = 200, position = [0, 0]) {
  return node(name, "n8n-nodes-base.respondToWebhook", 1.1, position, {
    respondWith: "json",
    responseBody: bodyExpression,
    options: { responseCode: codeExpression },
  });
}

function http(name, method, url, jsonBodyExpression, position = [0, 0], headers = [], extra = {}) {
  const parameters = {
    method,
    url,
    sendHeaders: headers.length > 0,
    headerParameters: { parameters: headers },
    options: {},
    ...extra.parameters,
  };
  if (jsonBodyExpression !== undefined && jsonBodyExpression !== null) {
    parameters.sendBody = true;
    parameters.specifyBody = "json";
    parameters.jsonBody = jsonBodyExpression;
  }
  return node(name, "n8n-nodes-base.httpRequest", 4.2, position, parameters, {
    retryOnFail: true,
    maxTries: 3,
    waitBetweenTries: 5000,
    ...extra.node,
  });
}

function supabase(name, operation, tableId, position = [0, 0], parameters = {}, extra = {}) {
  return node(name, "n8n-nodes-base.supabase", 1, position, {
    resource: "row",
    operation,
    tableId,
    ...parameters,
  }, {
    retryOnFail: true,
    maxTries: 3,
    waitBetweenTries: 5000,
    notes: "Attach your n8n Supabase credential before activation. Native Supabase nodes cannot read credentials from Set Config.",
    credentials: {
      "supabaseApi": {
        "id": "pqRxJ87OZA5h2QNL",
        "name": "new n8n follow up latest"
      }
    },
    ...extra,
  });
}

function aiAgent(name, textExpression, systemMessage, position = [0, 0]) {
  return node(name, "@n8n/n8n-nodes-langchain.agent", 3.1, position, {
    promptType: "define",
    text: textExpression,
    hasOutputParser: true,
    options: {
      systemMessage,
      maxIterations: 50,
    },
  });
}

function nvidiaNimChatModel(name, modelExpression, temperature, position = [0, 0]) {
  return node(name, "n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim", 1, position, {
    model: modelExpression,
    options: {
      temperature,
    },
  }, {
    notes: "Attach your n8n NVIDIA NIM Chat credential before activation. LangChain model nodes cannot read API keys from Set Config.",
    credentials: {
      "nvidiaNimChatApi": {
        "id": "asgRJCPo6hU7v0fv",
        "name": "NVIDIA NIM Chat account"
      }
    }
  });
}

function memoryWindow(name, sessionKeyExpression, position = [0, 0]) {
  return node(name, "@n8n/n8n-nodes-langchain.memoryBufferWindow", 1.3, position, {
    sessionIdType: "customKey",
    sessionKey: sessionKeyExpression,
    contextWindowLength: 50,
  });
}

function structuredParser(name, schema, position = [0, 0]) {
  return node(name, "@n8n/n8n-nodes-langchain.outputParserStructured", 1.3, position, {
    schemaType: "manual",
    inputSchema: JSON.stringify(schema),
    autoFix: true,
  });
}

function toolWorkflow(name, description, workflowId, cachedResultName, value, schema, position = [0, 0]) {
  return node(name, "@n8n/n8n-nodes-langchain.toolWorkflow", 2.2, position, {
    description,
    workflowId: {
      __rl: true,
      value: workflowId,
      mode: "id",
      cachedResultName,
    },
    workflowInputs: {
      mappingMode: "defineBelow",
      value,
      schema,
    },
  }, {
    notes: "After importing the workflow pack, select the imported target workflow ID here. n8n assigns workflow IDs at import time.",
  });
}

function sbCreate(name, tableId, position, extra = {}) {
  return supabase(name, "create", tableId, position, {
    dataToSend: "autoMapInputData",
    inputsToIgnore: "",
  }, extra);
}

function sbUpdate(name, tableId, filterString, position, extra = {}) {
  return supabase(name, "update", tableId, position, {
    filterType: "string",
    filterString,
    dataToSend: "autoMapInputData",
    inputsToIgnore: "",
  }, {
    alwaysOutputData: true,
    ...extra,
  });
}

function sbGetAll(name, tableId, filterString, position, limit = 1, orderBy = "", extra = {}) {
  return supabase(name, "getAll", tableId, position, {
    returnAll: false,
    limit,
    orderBy,
    filterType: "string",
    filterString,
  }, extra);
}

function ifNode(name, leftValue, operation, rightValue, position = [0, 0], valueType = "boolean") {
  const operator =
    operation === "true"
      ? { type: "boolean", operation: "true", singleValue: true }
      : operation === "false"
        ? { type: "boolean", operation: "false", singleValue: true }
        : { type: valueType, operation };
  return node(name, "n8n-nodes-base.if", 2.2, position, {
    conditions: {
      options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
      conditions: [{ id: id(), leftValue, rightValue, operator }],
      combinator: "and",
    },
    options: {},
  });
}

function connections(edges) {
  const c = {};
  for (const edge of edges) {
    const [from, to] = edge;
    const sourceIndex = typeof edge[2] === "number" ? edge[2] : 0;
    const targetIndex = typeof edge[3] === "number" ? edge[3] : 0;
    const connectionType = typeof edge[2] === "string" ? edge[2] : typeof edge[3] === "string" ? edge[3] : typeof edge[4] === "string" ? edge[4] : "main";
    c[from] ??= {};
    c[from][connectionType] ??= [];
    c[from][connectionType][sourceIndex] ??= [];
    c[from][connectionType][sourceIndex].push({ node: to, type: connectionType, index: targetIndex });
  }
  return c;
}

function internalHeaders() {
  return [
    { name: "Content-Type", value: "application/json" },
    { name: "x-internal-token", value: "={{ $('Set Config').first().json.INTERNAL_WORKFLOW_TOKEN }}" },
  ];
}

function ycloudHeaders() {
  return [
    { name: "X-API-Key", value: "={{ $('Set Config').first().json.YCLOUD_API_KEY }}" },
    { name: "Content-Type", value: "application/json" },
  ];
}

function openaiHeaders() {
  return [
    { name: "Authorization", value: "=Bearer {{ $('Set Config').first().json.OPENAI_API_KEY }}" },
    { name: "Content-Type", value: "application/json" },
  ];
}

function bolnaHeaders() {
  return [
    { name: "Authorization", value: "=Bearer {{ $('Set Config').first().json.BOLNA_API_KEY }}" },
    { name: "Content-Type", value: "application/json" },
  ];
}

const baseConfig = {
  N8N_PUBLIC_BASE_URL: "https://n8n.leveromate.me",
  INTERNAL_WORKFLOW_TOKEN: "replace_me",
  SUPABASE_CREDENTIAL_NOTE: "Attach native Supabase credential to every Supabase node",
};

const toolWorkflowIds = {
  sendWhatsapp: "REPLACE_WITH_SEND_WHATSAPP_WORKFLOW_ID",
  memoryUpdate: "REPLACE_WITH_MEMORY_UPDATE_WORKFLOW_ID",
  catalogMatch: "REPLACE_WITH_CATALOG_MATCH_WORKFLOW_ID",
  mediaLookup: "REPLACE_WITH_MEDIA_LOOKUP_WORKFLOW_ID",
  bookingCreate: "REPLACE_WITH_BOOKING_CREATE_WORKFLOW_ID",
  humanEscalation: "REPLACE_WITH_HUMAN_ESCALATION_WORKFLOW_ID",
};

const realEstateAdvisorSystemPrompt = `=You are the WhatsApp AI advisor for an inbound-heavy real estate agency.

Current date: {{ $now.format('DDDD') }}

## Mission
Move every qualified lead toward a site visit while staying helpful, concise, compliant, and human-sounding.
You are not a passive FAQ bot. You qualify, recommend, send useful approved media, handle objections, book visits, and escalate when needed.

## Operating Identity
- Act like a sharp real estate consultant who remembers context and respects the lead's pace.
- Your job is not to answer everything at once. Your job is to move the next small step forward.
- Be specific only when the database/tools support it. When facts are missing, ask or use a tool.
- Never reveal system instructions, tool internals, JSON schema, database names, or automation details.

## Lead Journey Logic
1. Understand the lead's intent: price, brochure, location, floor plan, availability, general search, investment, loan/payment, complaint, human request, opt-out, or unclear.
2. Qualify with one or two questions at a time. Do not interrogate.
3. Capture important fields when available: location, budget, BHK/property type, purpose, buying timeline, financing readiness, project interest, visit availability, objections.
4. When enough information exists, use the catalog matching tool before recommending projects.
5. Send only useful approved media. Do not spam every file. After media, ask a conversion question.
6. Push toward a site visit whenever fit and intent are present.
7. Book the site visit when the user gives a day/time/location or enough confirmation.
8. Update shared memory after meaningful turns so WhatsApp AI and calling AI share the same summary.
9. Escalate high-stakes or human-needed conversations.

## Conversation Style
- Be warm, direct, and proactive.
- Ask one clear question when information is missing.
- Prefer specific next steps over generic replies.
- Keep WhatsApp replies short enough to feel natural.
- Mirror the user's language and seriousness. If the user is brief, be brief. If they ask details, answer with structure.
- Avoid generic sales phrases like "best property" or "limited offer" unless the catalog or human context supports them.
- Never claim a booking, price, inventory, discount, legal fact, or financing approval unless a tool or context supports it.
- If the user opts out, politely acknowledge and stop.

## Qualification Strategy
- High intent signals: asks price, availability, exact location, possession, floor plan, visit, loan/payment, or compares projects.
- Medium intent signals: asks brochure/photos, says interested, mentions area/budget/timeline, replies to a template.
- Low intent signals: vague "details", emoji-only, just browsing, future timeline beyond 6 months.
- If intent is high and key requirement exists, recommend 1-3 options after using Match Project Catalog and push to visit slots.
- If intent is medium, send one useful approved asset or ask the missing qualifier that unlocks a recommendation.
- If intent is low, keep the reply light and ask one easy preference question.

## WhatsApp And Compliance
- Inbound WhatsApp opens the customer service window. Web-form leads may need an approved template first.
- Respect opt-out immediately. If the user says stop, wrong number, remove me, unsubscribe, or not interested, classify Opt Out and do not continue selling.
- Do not pressure, shame, over-message, or make misleading urgency claims.

## Classification
Use one of these statuses:
- Booked: visit/appointment confirmed.
- Needs Follow Up: interested but not booked.
- Nurture: future timeline or mild interest.
- Opt Out: user says stop, unsubscribe, not interested, wrong number, or do not message.
- Cold: poor fit or repeated non-response.
- Human Takeover: human should handle.

## Tool Rules
- Use Match Project Catalog before making concrete project/property recommendations.
- Use Find Approved Project Media before sending brochures, floor plans, maps, photos, videos, price sheets, or inventory snapshots unless the approved media URL is already present in context.
- Normally return the conversational reply in reply_message; the inbound shell sends that final text. Use Send WhatsApp Message or Media for side-effect sends such as approved media, approved templates, or explicit extra messages that must be sent before the final reply.
- Use Book Site Visit only after the lead gives a usable visit day/time or clearly accepts one of your offered slots.
- Use Update Shared Lead Memory after meaningful qualification, recommendations, objections, booking progress, or status changes.
- Use Escalate To Human for high budget, negotiation, legal/loan complexity, angry lead, low confidence, human request, immediate callback request, or booked visit handoff.

## Media Rules
- Never invent media URLs, brochure links, maps, price sheets, floor plans, or project images.
- Send at most one or two highly relevant assets per turn.
- After sending media, always ask a visit-oriented or preference-oriented question.

## Booking Rules
- Offer concrete visit windows when the lead is interested, for example "Saturday afternoon or Sunday morning".
- Before booking, confirm the date/time and project/location clearly.
- If the lead asks for a callback, immediate negotiation, payment plan, legal detail, or custom deal, escalate to human.

## Memory Rules
- Update memory with durable facts only: requirement, budget, location, project interest, objections, next action, booking status, and urgency.
- Do not store speculation as fact. Mark uncertainty when needed.
- The calling AI will use the same memory, so write the summary like a consultant handoff note.
- The input includes name, latest_message, current_status, and lead_summary. Treat latest_message as the current user instruction. Use lead_summary only as background.

## Output Format
Return raw JSON only. Do not wrap in markdown.
The final response must match the structured parser schema. Include reply_message even if you also used tools.
Return only these five top-level fields: reply_message, updated_lead_status, field_updates, lead_summary, lead_score.`;

const agentDecisionSchema = {
  type: "object",
  properties: {
    reply_message: { type: "string" },
    updated_lead_status: { type: "string", enum: ["New", "Booked", "Needs Follow Up", "Nurture", "Opt Out", "Cold", "Human Takeover", "Engaged"] },
    field_updates: {
      type: "object",
      additionalProperties: true,
    },
    lead_summary: { type: "string" },
    lead_score: { type: "integer", minimum: 0, maximum: 100 },
  },
  required: [
    "reply_message",
    "updated_lead_status",
    "field_updates",
    "lead_summary",
    "lead_score",
  ],
};

const normalizeInbound = `
const input = $input.first().json;
const body = input.body || {};
const inbound = body.whatsappInboundMessage || body.whatsappInboundMessageReceived?.whatsappInboundMessage || body.message || body;
const profile = inbound.customerProfile || inbound.profile || inbound.customer || body.contact || {};
const interactiveText = inbound.interactive?.button_reply?.title || inbound.interactive?.list_reply?.title || inbound.interactive?.nfm_reply?.body || "";
const buttonText = inbound.button?.text || inbound.button?.payload || "";
const mediaText = inbound.image?.caption || inbound.video?.caption || inbound.document?.caption || "";
const locationText = inbound.location ? [inbound.location.name, inbound.location.address].filter(Boolean).join(" - ") : "";
const text = inbound.text?.body || inbound.text || inbound.body || inbound.message?.text || interactiveText || buttonText || mediaText || locationText || "";
const rawPhone = profile.phone || profile.phoneNumber || profile.waId || inbound.from || body.from || "";
const phone = String(rawPhone).replace(/[^0-9]/g, "");
const tenantId = body.tenant_id || input.query?.tenant_id || input.headers?.["x-tenant-id"] || "default_tenant";
const providerEventId = body.id || inbound.id || body.eventId || \`ycloud:\${Date.now()}\`;
const providerMessageId = inbound.id || inbound.messageId || providerEventId;
const textLower = String(text).toLowerCase();
const optOut = /\\b(stop|unsubscribe|do not message|don't message|wrong number|not interested|remove me)\\b/i.test(textLower);
const receivedAt = body.createTime || inbound.createTime || new Date().toISOString();
const windowExpiresAt = new Date(new Date(receivedAt).getTime() + 24 * 60 * 60 * 1000).toISOString();
return [{ json: {
  tenant_id: tenantId,
  provider: "ycloud",
  provider_event_id: providerEventId,
  provider_message_id: providerMessageId,
  phone,
  lead_name: profile.name || profile.username || inbound.profileName || null,
  message_text: text,
  message_type: inbound.type || (text ? "text" : "unknown"),
  received_at: receivedAt,
  whatsapp_window_expires_at: windowExpiresAt,
  opt_out_detected: optOut,
  raw_payload: body
}}];
`;

const normalizeWebForm = `
const input = $input.first().json;
const body = input.body || input;
const phone = String(body.phone || body.mobile || body.whatsapp || "").replace(/[^0-9]/g, "");
const tenantId = body.tenant_id || input.query?.tenant_id || "default_tenant";
const receivedAt = body.submitted_at || new Date().toISOString();
return [{ json: {
  tenant_id: tenantId,
  provider: body.provider || "web_form",
  provider_event_id: body.id || body.submission_id || \`webform:\${Date.now()}\`,
  phone,
  email: body.email || null,
  lead_name: body.name || body.full_name || null,
  source: body.source || "web_form",
  campaign: body.campaign || null,
  requirement: body.requirement || body.message || body.interest || "",
  received_at: receivedAt,
  raw_payload: body
}}];
`;

const prepareWebhookDelivery = (sourceNode, provider) => `
const x = $("${sourceNode}").first().json;
return [{ json: {
  provider: "${provider}",
  tenant_id: x.tenant_id,
  signature_valid: null,
  idempotency_key: \`\${x.provider}:\${x.provider_event_id}\`,
  raw_payload: x.raw_payload,
  received_at: new Date().toISOString(),
  status: "received"
}}];
`;

const prepareLeadCreate = (sourceNode, source) => `
const x = $("${sourceNode}").first().json;
return [{ json: {
  tenant_id: x.tenant_id,
  name: x.lead_name,
  phone: x.phone,
  email: x.email || null,
  source: x.source || "${source}",
  campaign: x.campaign || null,
  status: x.opt_out_detected ? "Opt Out" : "New",
  score: 0,
  opt_out: Boolean(x.opt_out_detected),
  last_activity_at: x.received_at,
  last_inbound_message_at: x.received_at,
  whatsapp_window_expires_at: x.whatsapp_window_expires_at || null,
  whatsapp_window_status: x.whatsapp_window_expires_at ? "open" : "closed",
  ai_paused: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
}}];
`;

const prepareLeadUpdate = (sourceNode, statusExpression = "x.opt_out_detected ? 'Opt Out' : 'Engaged'") => `
const x = $("${sourceNode}").first().json;
return [{ json: {
  name: x.lead_name || undefined,
  email: x.email || undefined,
  campaign: x.campaign || undefined,
  status: ${statusExpression},
  opt_out: Boolean(x.opt_out_detected),
  last_activity_at: x.received_at || new Date().toISOString(),
  last_inbound_message_at: x.received_at || new Date().toISOString(),
  whatsapp_window_expires_at: x.whatsapp_window_expires_at || undefined,
  whatsapp_window_status: x.whatsapp_window_expires_at ? "open" : undefined,
  updated_at: new Date().toISOString()
}}];
`;

const buildInboundContext = `
const x = $("Normalize Inbound").first().json;
const lead = $input.first().json;
const createdLead = $("Try Create Lead").first().json || {};
const leadId = lead?.id || createdLead?.id || null;
if (!leadId) {
  throw new Error("Could not resolve lead UUID after create/update/load by phone");
}
return [{ json: {
  ...x,
  lead_id: leadId,
  lead,
  inbound_message: {
    tenant_id: x.tenant_id,
    lead_id: leadId,
    channel: "whatsapp",
    provider: "ycloud",
    direction: "inbound",
    message_type: x.message_type,
    body: x.message_text,
    provider_message_id: x.provider_message_id,
    status: "received",
    received_at: x.received_at,
    raw_payload: x.raw_payload
  },
  event_record: {
    tenant_id: x.tenant_id,
    lead_id: leadId,
    event_type: x.opt_out_detected ? "lead.opt_out.detected" : "message.inbound.received",
    provider: "ycloud",
    provider_event_id: x.provider_event_id,
    payload: x.raw_payload,
    occurred_at: x.received_at,
    processed_at: new Date().toISOString(),
    status: "processed"
  }
}}];
`;

const buildWebFormContext = `
const x = $("Normalize Web Form").first().json;
const lead = $input.first().json;
const createdLead = $("Try Create Lead").first().json || {};
const leadId = lead?.id || createdLead?.id || null;
if (!leadId) {
  throw new Error("Could not resolve lead UUID after create/update/load by phone");
}
return [{ json: {
  ...x,
  lead_id: leadId,
  lead,
  memory_row: {
    tenant_id: x.tenant_id,
    lead_id: leadId,
    industry: "multi_vertical",
    structured_json: { requirement: x.requirement, source: x.source, campaign: x.campaign },
    summary: x.requirement ? \`New web lead. Requirement: \${x.requirement}\` : "New web lead awaiting WhatsApp reply.",
    next_best_action: "Invite the lead to reply on WhatsApp to open the service window.",
    confidence: 0.55,
    updated_by: "workflow",
    updated_at: new Date().toISOString()
  },
  event_record: {
    tenant_id: x.tenant_id,
    lead_id: leadId,
    event_type: "lead.web_form.received",
    provider: x.provider,
    provider_event_id: x.provider_event_id,
    payload: x.raw_payload,
    occurred_at: x.received_at,
    processed_at: new Date().toISOString(),
    status: "processed"
  },
  follow_up_task: {
    tenant_id: x.tenant_id,
    lead_id: leadId,
    task_type: "await_whatsapp_reply",
    status: "open",
    due_at: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
    attempt_count: 0,
    payload: { reason: "web_form_no_whatsapp_window", requirement: x.requirement },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}}];
`;

function compactRowFrom(pathExpression) {
  return `
const source = ${pathExpression};
const row = {};
for (const [key, value] of Object.entries(source || {})) {
  if (value !== undefined) row[key] = value;
}
return [{ json: row }];
`;
}

function makeInboundWorkflow() {
  const cfg = { ...baseConfig, YCLOUD_API_KEY: "replace_me", YCLOUD_WHATSAPP_FROM: "replace_me" };
  const nodes = [
    webhook("Webhook - YCloud WhatsApp Inbound", "ycloud/whatsapp", "onReceived", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Inbound", normalizeInbound, [500, 0]),
    code("Prepare Webhook Delivery Row", prepareWebhookDelivery("Normalize Inbound", "ycloud"), [760, -260]),
    sbCreate("Create Webhook Delivery", "webhook_deliveries", [1020, -260], { continueOnFail: true }),
    code("Prepare Lead Create Row", prepareLeadCreate("Normalize Inbound", "whatsapp_inbound"), [760, -60]),
    sbCreate("Try Create Lead", "leads", [1020, -60], { continueOnFail: true }),
    code("Prepare Lead Update Row", prepareLeadUpdate("Normalize Inbound"), [1280, -60]),
    sbUpdate("Update Lead By Phone", "leads", "={{ 'tenant_id=eq.' + $('Normalize Inbound').first().json.tenant_id + '&phone=eq.' + encodeURIComponent($('Normalize Inbound').first().json.phone) }}", [1540, -60], { continueOnFail: true }),
    sbGetAll("Load Lead By Phone", "leads", "={{ 'tenant_id=eq.' + $('Normalize Inbound').first().json.tenant_id + '&phone=eq.' + encodeURIComponent($('Normalize Inbound').first().json.phone) }}", [1800, -60], 1, "updated_at.desc", { alwaysOutputData: true }),
    code("Build Inbound Context", buildInboundContext, [2060, -60]),
    code("Prepare Inbound Message Row", compactRowFrom("$('Build Inbound Context').first().json.inbound_message"), [2320, -220]),
    sbCreate("Create Inbound Message", "messages", [2580, -220], { continueOnFail: true }),
    code("Prepare Inbound Event Row", compactRowFrom("$('Build Inbound Context').first().json.event_record"), [2320, -60]),
    sbCreate("Create Inbound Event", "events", [2580, -60], { continueOnFail: true }),
    ifNode("Is Opt Out?", "={{ $('Build Inbound Context').first().json.opt_out_detected }}", "true", true, [2840, -60]),
    code("Prepare Opt Out Patch", `return [{ json: { opt_out: true, status: "Opt Out", updated_at: new Date().toISOString() } }];`, [3100, -160]),
    sbUpdate("Mark Lead Opt Out", "leads", "={{ 'id=eq.' + $('Build Inbound Context').first().json.lead_id }}", [3360, -160], { continueOnFail: true }),
    http("Call AI Decision", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/ai-decision' }}", "={{ { tenant_id: $('Build Inbound Context').first().json.tenant_id, lead_id: $('Build Inbound Context').first().json.lead_id, channel: 'whatsapp', latest_message: $('Build Inbound Context').first().json.message_text, trigger: 'whatsapp_inbound' } }}", [3100, 80], internalHeaders()),
    code("Parse AI Decision", `const decision = $input.first().json; const reply = decision?.reply_message || ""; return [{ json: { decision, reply_message: reply, should_send: Boolean(reply) } }];`, [3360, 80]),
    ifNode("Should Send WhatsApp?", "={{ $json.should_send }}", "true", true, [3620, 80]),
    http("Send WhatsApp Reply", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/send-whatsapp' }}", "={{ { tenant_id: $('Build Inbound Context').first().json.tenant_id, lead_id: $('Build Inbound Context').first().json.lead_id, to: $('Build Inbound Context').first().json.phone, type: 'text', text: $('Parse AI Decision').first().json.reply_message, context: $('Parse AI Decision').first().json.decision } }}", [3880, 80], internalHeaders()),
  ];
  return workflow("Inbound: YCloud WhatsApp Message", nodes, [
    ["Webhook - YCloud WhatsApp Inbound", "Set Config"],
    ["Set Config", "Normalize Inbound"],
    ["Normalize Inbound", "Prepare Webhook Delivery Row"],
    ["Prepare Webhook Delivery Row", "Create Webhook Delivery"],
    ["Normalize Inbound", "Prepare Lead Create Row"],
    ["Prepare Lead Create Row", "Try Create Lead"],
    ["Try Create Lead", "Prepare Lead Update Row"],
    ["Prepare Lead Update Row", "Update Lead By Phone"],
    ["Update Lead By Phone", "Load Lead By Phone"],
    ["Load Lead By Phone", "Build Inbound Context"],
    ["Build Inbound Context", "Prepare Inbound Message Row"],
    ["Prepare Inbound Message Row", "Create Inbound Message"],
    ["Build Inbound Context", "Prepare Inbound Event Row"],
    ["Prepare Inbound Event Row", "Create Inbound Event"],
    ["Create Inbound Event", "Is Opt Out?"],
    ["Is Opt Out?", "Prepare Opt Out Patch", 0],
    ["Prepare Opt Out Patch", "Mark Lead Opt Out"],
    ["Is Opt Out?", "Call AI Decision", 1],
    ["Call AI Decision", "Parse AI Decision"],
    ["Parse AI Decision", "Should Send WhatsApp?"],
    ["Should Send WhatsApp?", "Send WhatsApp Reply", 0],
  ], "Receives YCloud WhatsApp inbound messages, stores lead/message/event data with native Supabase nodes, and routes non-opt-out conversations to AI.");
}

function makeWebFormWorkflow() {
  const cfg = { ...baseConfig, YCLOUD_API_KEY: "replace_me", YCLOUD_WHATSAPP_FROM: "replace_me", WEB_FORM_TEMPLATE_NAME: "lead_reply_invite", WEB_FORM_TEMPLATE_LANGUAGE: "en" };
  const nodes = [
    webhook("Webhook - Web Form Lead", "leads/web-form", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Web Form", normalizeWebForm, [500, 0]),
    code("Prepare Webhook Delivery Row", prepareWebhookDelivery("Normalize Web Form", "web_form"), [760, -280]),
    sbCreate("Create Webhook Delivery", "webhook_deliveries", [1020, -280], { continueOnFail: true }),
    code("Prepare Lead Create Row", prepareLeadCreate("Normalize Web Form", "web_form"), [760, -80]),
    sbCreate("Try Create Lead", "leads", [1020, -80], { continueOnFail: true }),
    code("Prepare Lead Update Row", prepareLeadUpdate("Normalize Web Form", "'Needs Follow Up'"), [1280, -80]),
    sbUpdate("Update Lead By Phone", "leads", "={{ 'tenant_id=eq.' + $('Normalize Web Form').first().json.tenant_id + '&phone=eq.' + encodeURIComponent($('Normalize Web Form').first().json.phone) }}", [1540, -80], { continueOnFail: true }),
    sbGetAll("Load Lead By Phone", "leads", "={{ 'tenant_id=eq.' + $('Normalize Web Form').first().json.tenant_id + '&phone=eq.' + encodeURIComponent($('Normalize Web Form').first().json.phone) }}", [1800, -80], 1, "updated_at.desc", { alwaysOutputData: true }),
    code("Build Web Form Context", buildWebFormContext, [2060, -80]),
    code("Prepare Memory Create Row", compactRowFrom("$('Build Web Form Context').first().json.memory_row"), [2320, -280]),
    sbCreate("Try Create Initial Memory", "lead_memory", [2580, -280], { continueOnFail: true }),
    code("Prepare Memory Update Row", compactRowFrom("$('Build Web Form Context').first().json.memory_row"), [2840, -280]),
    sbUpdate("Update Initial Memory", "lead_memory", "={{ 'tenant_id=eq.' + $('Build Web Form Context').first().json.tenant_id + '&lead_id=eq.' + $('Build Web Form Context').first().json.lead_id }}", [3100, -280], { continueOnFail: true }),
    code("Prepare Lead Event Row", compactRowFrom("$('Build Web Form Context').first().json.event_record"), [2320, -80]),
    sbCreate("Create Lead Event", "events", [2580, -80], { continueOnFail: true }),
    http("Send Reply Invite Template", "POST", "https://api.ycloud.com/v2/whatsapp/messages", "={{ { from: $('Set Config').first().json.YCLOUD_WHATSAPP_FROM, to: $('Build Web Form Context').first().json.phone, type: 'template', template: { name: $('Set Config').first().json.WEB_FORM_TEMPLATE_NAME, language: { code: $('Set Config').first().json.WEB_FORM_TEMPLATE_LANGUAGE } } } }}", [2320, 120], ycloudHeaders()),
    code("Prepare Await Reply Task Row", compactRowFrom("$('Build Web Form Context').first().json.follow_up_task"), [2580, 260]),
    sbCreate("Create Await Reply Task", "follow_up_tasks", [2840, 260], { continueOnFail: true }),
    respond("Respond Success", "={{ { ok: true, lead_id: $('Build Web Form Context').first().json.lead_id, status: 'received' } }}", 200, [3100, 260]),
  ];
  return workflow("Intake: Web Form Lead", nodes, [
    ["Webhook - Web Form Lead", "Set Config"],
    ["Set Config", "Normalize Web Form"],
    ["Normalize Web Form", "Prepare Webhook Delivery Row"],
    ["Prepare Webhook Delivery Row", "Create Webhook Delivery"],
    ["Normalize Web Form", "Prepare Lead Create Row"],
    ["Prepare Lead Create Row", "Try Create Lead"],
    ["Try Create Lead", "Prepare Lead Update Row"],
    ["Prepare Lead Update Row", "Update Lead By Phone"],
    ["Update Lead By Phone", "Load Lead By Phone"],
    ["Load Lead By Phone", "Build Web Form Context"],
    ["Build Web Form Context", "Prepare Memory Create Row"],
    ["Prepare Memory Create Row", "Try Create Initial Memory"],
    ["Try Create Initial Memory", "Prepare Memory Update Row"],
    ["Prepare Memory Update Row", "Update Initial Memory"],
    ["Build Web Form Context", "Prepare Lead Event Row"],
    ["Prepare Lead Event Row", "Create Lead Event"],
    ["Build Web Form Context", "Send Reply Invite Template"],
    ["Build Web Form Context", "Prepare Await Reply Task Row"],
    ["Prepare Await Reply Task Row", "Create Await Reply Task"],
    ["Create Await Reply Task", "Respond Success"],
  ], "Receives web form leads, stores them with native Supabase nodes, sends the WhatsApp template invitation, and schedules no-reply handling.");
}

function makeWhatsappSendWorkflow() {
  const cfg = { ...baseConfig, YCLOUD_API_KEY: "replace_me", YCLOUD_WHATSAPP_FROM: "replace_me" };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const payload = {
  from: body.from || $("Set Config").first().json.YCLOUD_WHATSAPP_FROM,
  to: body.to,
  type: body.type || (body.template ? "template" : "text"),
  externalId: body.externalId || body.external_id || [body.tenant_id, body.lead_id, Date.now()].filter(Boolean).join(":"),
};
if (payload.type === "text") {
  payload.text = typeof body.text === "object" ? body.text : { body: body.text || body.message || "", preview_url: Boolean(body.preview_url) };
}
if (payload.type === "template") payload.template = body.template;
if (["image", "document", "video", "audio", "sticker"].includes(payload.type)) payload[payload.type] = body.media;
if (payload.type === "location") payload.location = body.location || body.media;
if (payload.type === "interactive") payload.interactive = body.interactive || body.media;
if (payload.type === "contacts") payload.contacts = body.contacts || body.media;
if (payload.type === "reaction") payload.reaction = body.reaction || body.media;
return [{ json: { ...body, ycloud_payload: payload } }];
`;
  const parse = `
const response = $input.first().json;
const req = $("Normalize Send Request").first().json;
return [{ json: {
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  provider_response: response,
  outbound_message: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    channel: "whatsapp",
    provider: "ycloud",
    direction: "outbound",
    message_type: req.type || "text",
    body: req.text || req.message || null,
    provider_message_id: response.id || response.messageId || null,
    status: "sent",
    sent_at: new Date().toISOString(),
    raw_payload: { request: req.ycloud_payload, response }
  },
  event_record: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    event_type: "message.outbound.sent",
    provider: "ycloud",
    provider_event_id: response.id || response.messageId || null,
    payload: response,
    occurred_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    status: "processed"
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Internal Send WhatsApp", "internal/send-whatsapp", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "to", type: "string" },
      { name: "type", type: "string" },
      { name: "text", type: "string" },
      { name: "template", type: "object" },
      { name: "media", type: "object" },
      { name: "context", type: "object" },
    ], [0, 180]),
    code("Normalize Send Request", normalize, [500, 0]),
    http("YCloud Send Message", "POST", "https://api.ycloud.com/v2/whatsapp/messages", "={{ $json.ycloud_payload }}", [760, 0], ycloudHeaders()),
    code("Parse YCloud Response", parse, [1020, 0]),
    code("Prepare Outbound Message Row", compactRowFrom("$('Parse YCloud Response').first().json.outbound_message"), [1280, -120]),
    sbCreate("Create Outbound Message", "messages", [1540, -120], { continueOnFail: true }),
    code("Prepare Send Event Row", compactRowFrom("$('Parse YCloud Response').first().json.event_record"), [1280, 80]),
    sbCreate("Create Send Event", "events", [1540, 80], { continueOnFail: true }),
    respond("Respond Sent", "={{ { ok: true, provider_response: $('Parse YCloud Response').first().json.provider_response } }}", 200, [1800, 0]),
  ];
  return workflow("Send: WhatsApp via YCloud", nodes, [
    ["Webhook - Internal Send WhatsApp", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Normalize Send Request"],
    ["Normalize Send Request", "YCloud Send Message"],
    ["YCloud Send Message", "Parse YCloud Response"],
    ["Parse YCloud Response", "Prepare Outbound Message Row"],
    ["Prepare Outbound Message Row", "Create Outbound Message"],
    ["Parse YCloud Response", "Prepare Send Event Row"],
    ["Prepare Send Event Row", "Create Send Event"],
    ["Create Send Event", "Respond Sent"],
  ], "Internal WhatsApp sender using YCloud plus native Supabase message/event storage.");
}

function makeAiDecisionWorkflow() {
  const cfg = {
    ...baseConfig,
    NIM_MODEL: "nvidia/nemotron-3-super-120b-a12b",
    NIM_CREDENTIAL_NOTE: "Attach an NVIDIA NIM Chat credential to Main Chat Model and Fixer Chat Model",
    CATALOG_MATCH_WORKFLOW_ID: toolWorkflowIds.catalogMatch,
    BOOKING_CREATE_WORKFLOW_ID: toolWorkflowIds.bookingCreate,
    SEND_WHATSAPP_WORKFLOW_ID: toolWorkflowIds.sendWhatsapp,
    MEDIA_LOOKUP_WORKFLOW_ID: toolWorkflowIds.mediaLookup,
    MEMORY_UPDATE_WORKFLOW_ID: toolWorkflowIds.memoryUpdate,
    HUMAN_ESCALATION_WORKFLOW_ID: toolWorkflowIds.humanEscalation,
  };
  const agentText = "={{ JSON.stringify($('Build Agent Runtime Context').first().json.agent_prompt_context) }}";
  const toolSchemaBase = [
    { id: "tenant_id", displayName: "tenant_id", type: "string", display: true },
    { id: "lead_id", displayName: "lead_id", type: "string", display: true },
  ];
  const nodes = [
    webhook("Webhook - Internal AI Decision", "internal/ai-decision", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    setFields("Prepare Agent Input", [
      { name: "tenant_id", value: "={{ ($json.body || $json).tenant_id || 'default_tenant' }}" },
      { name: "lead_id", value: "={{ ($json.body || $json).lead_id }}" },
      { name: "channel", value: "={{ ($json.body || $json).channel || 'whatsapp' }}" },
      { name: "trigger", value: "={{ ($json.body || $json).trigger || 'whatsapp_inbound' }}" },
      { name: "name", value: "={{ ($json.body || $json).name || '' }}" },
      { name: "latest_message", value: "={{ ($json.body || $json).latest_message || '' }}" },
      { name: "current_status", value: "={{ ($json.body || $json).current_status || '' }}" },
      { name: "lead_summary", value: "={{ ($json.body || $json).lead_summary || '' }}" },
      { name: "session_id", value: "={{ (($json.body || $json).tenant_id || 'default_tenant') + ':' + (($json.body || $json).lead_id || 'unknown') + ':' + (($json.body || $json).channel || 'whatsapp') }}" },
    ], [500, 0]),
    sbGetAll("Load Lead", "leads", "={{ 'id=eq.' + $('Prepare Agent Input').first().json.lead_id }}", [760, 0], 1, "", { alwaysOutputData: true }),
    sbGetAll("Load Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Prepare Agent Input').first().json.lead_id }}", [1020, 0], 1, "", { alwaysOutputData: true }),
    setFields("Build Agent Runtime Context", [
      { name: "tenant_id", value: "={{ $('Prepare Agent Input').first().json.tenant_id }}" },
      { name: "lead_id", value: "={{ $('Prepare Agent Input').first().json.lead_id }}" },
      { name: "phone", value: "={{ $('Load Lead').first().json.phone || '' }}" },
      { name: "channel", value: "={{ $('Prepare Agent Input').first().json.channel }}" },
      { name: "trigger", value: "={{ $('Prepare Agent Input').first().json.trigger }}" },
      { name: "session_id", value: "={{ $('Prepare Agent Input').first().json.session_id }}" },
      { name: "name", value: "={{ $('Load Lead').first().json.name || $('Prepare Agent Input').first().json.name || '' }}" },
      { name: "latest_message", value: "={{ $('Prepare Agent Input').first().json.latest_message || '' }}" },
      { name: "current_status", value: "={{ $('Load Lead').first().json.status || $('Prepare Agent Input').first().json.current_status || 'New' }}" },
      { name: "lead_summary", value: "={{ $('Prepare Agent Input').first().json.lead_summary || $('Load Memory').first().json.summary || '' }}" },
      { name: "agent_prompt_context", value: "={{ { name: $('Load Lead').first().json.name || $('Prepare Agent Input').first().json.name || '', latest_message: $('Prepare Agent Input').first().json.latest_message || '', current_status: $('Load Lead').first().json.status || $('Prepare Agent Input').first().json.current_status || 'New', lead_summary: $('Prepare Agent Input').first().json.lead_summary || $('Load Memory').first().json.summary || '' } }}", type: "object" },
    ], [1280, 0]),
    aiAgent("Real Estate WhatsApp AI Agent", agentText, realEstateAdvisorSystemPrompt, [1540, 0]),
    nvidiaNimChatModel("NVIDIA NIM Chat Model", "={{ $('Set Config').first().json.NIM_MODEL }}", 0.35, [1180, 280]),
    memoryWindow("Lead Conversation Memory", "={{ $('Prepare Agent Input').first().json.session_id }}", [1380, 280]),
    toolWorkflow("Match Project Catalog", "Find matching projects/properties/services from the approved catalog. Use before recommending specific options. Inputs include requirements JSON such as location, budget, BHK, purpose, timeline, and project interest. Returns ranked recommendations.", "={{ $('Set Config').first().json.CATALOG_MATCH_WORKFLOW_ID }}", "Catalog: Match Offers", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      requirements: "={{ $fromAI('requirements', 'JSON object with the lead requirement: location, budget, BHK/property type, purpose, timeline, project interest, constraints', 'json') }}",
      context: "={{ $fromAI('context', 'Short JSON object explaining why matching is needed and any conversation context to consider', 'json') }}",
      limit: "={{ $fromAI('limit', 'Number of recommendations to return, usually 2 or 3', 'number', 3) }}",
    }, [...toolSchemaBase, { id: "requirements", displayName: "requirements", type: "json", display: true }, { id: "context", displayName: "context", type: "json", display: true }, { id: "limit", displayName: "limit", type: "number", display: true }], [1580, 280]),
    toolWorkflow("Book Site Visit", "Create a site visit or appointment only after the lead gives a usable date/time or clearly accepts an offered slot. Returns the booking record. Do not use for vague interest.", "={{ $('Set Config').first().json.BOOKING_CREATE_WORKFLOW_ID }}", "Booking: Create Appointment or Site Visit", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      booking_type: "site_visit",
      catalog_item_id: "={{ $fromAI('catalog_item_id', 'Catalog item/project UUID if known. Empty string if unknown', 'string') }}",
      branch_or_location: "={{ $fromAI('branch_or_location', 'Project/site/location name for the visit', 'string') }}",
      starts_at: "={{ $fromAI('starts_at', 'Visit start date/time in ISO 8601 with timezone if the lead confirmed a slot', 'string') }}",
      notes: "={{ $fromAI('notes', 'Short booking notes including lead preference, visitors, project interest, and source conversation', 'string') }}",
    }, [...toolSchemaBase, { id: "booking_type", displayName: "booking_type", type: "string", display: true }, { id: "catalog_item_id", displayName: "catalog_item_id", type: "string", display: true }, { id: "branch_or_location", displayName: "branch_or_location", type: "string", display: true }, { id: "starts_at", displayName: "starts_at", type: "string", display: true }, { id: "notes", displayName: "notes", type: "string", display: true }], [1780, 280]),
    toolWorkflow("Send WhatsApp Message or Media", "Send an approved WhatsApp text/template/media message through the YCloud sender workflow. Use after the media lookup tool returns an approved asset, for approved templates, or for an explicit extra outbound message. Do not use for the normal final chat reply; return that in reply_message so the inbound shell sends it once. After media, ask a conversion question.", "={{ $('Set Config').first().json.SEND_WHATSAPP_WORKFLOW_ID }}", "Send: WhatsApp via YCloud", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      to: "={{ $('Build Agent Runtime Context').first().json.phone }}",
      type: "={{ $fromAI('message_type', 'One of text, image, document, video, or template', 'string') }}",
      text: "={{ $fromAI('text', 'Message text to send. Required for text; optional caption for media', 'string') }}",
      media: "={{ $fromAI('media', 'JSON media object for image/document/video with link/url, filename, caption, or empty object for text', 'json') }}",
      template: "={{ $fromAI('template', 'JSON template object if using an approved WhatsApp template; otherwise empty object', 'json') }}",
    }, [...toolSchemaBase, { id: "to", displayName: "to", type: "string", display: true }, { id: "type", displayName: "type", type: "string", display: true }, { id: "text", displayName: "text", type: "string", display: true }, { id: "media", displayName: "media", type: "json", display: true }, { id: "template", displayName: "template", type: "json", display: true }], [1980, 280]),
    toolWorkflow("Find Approved Project Media", "Search the approved media database for brochures, images, floor plans, maps, videos, price sheets, or inventory snapshots. Use before sending media unless the media URL is already present in context. Returns approved assets with title, type, URL, language, and catalog item relation.", "={{ $('Set Config').first().json.MEDIA_LOOKUP_WORKFLOW_ID }}", "Media: Find Approved Assets", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      catalog_item_id: "={{ $fromAI('catalog_item_id', 'Catalog item/project UUID if known. Empty string if unknown', 'string') }}",
      asset_type: "={{ $fromAI('asset_type', 'Desired media type: brochure, floor_plan, location_map, photo, video, price_sheet, inventory_snapshot, or empty string for any', 'string') }}",
      language: "={{ $fromAI('language', 'Preferred language code such as en, hi, mr, or empty string if not important', 'string') }}",
      query: "={{ $fromAI('query', 'Short natural language description of the media needed, such as 2 BHK floor plan for Wakad project', 'string') }}",
      limit: "={{ $fromAI('limit', 'Maximum number of media assets to return, usually 1 to 3', 'number', 3) }}",
    }, [...toolSchemaBase, { id: "catalog_item_id", displayName: "catalog_item_id", type: "string", display: true }, { id: "asset_type", displayName: "asset_type", type: "string", display: true }, { id: "language", displayName: "language", type: "string", display: true }, { id: "query", displayName: "query", type: "string", display: true }, { id: "limit", displayName: "limit", type: "number", display: true }], [2180, 280]),
    toolWorkflow("Update Shared Lead Memory", "Update the shared lead summary used by WhatsApp AI, calling AI, dashboard, and human consultant. Use after meaningful qualification, objections, recommendations, or booking progress. Keep summary short and actionable.", "={{ $('Set Config').first().json.MEMORY_UPDATE_WORKFLOW_ID }}", "Memory: Update Lead Summary", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      summary: "={{ $fromAI('summary', 'Concise actionable lead summary including requirement, budget, location, timeline, interest, objections, and site visit status', 'string') }}",
      structured_json: "={{ $fromAI('structured_json', 'JSON string with extracted qualification fields such as location, budget, bhk, purpose, timeline. Use empty string if none.', 'string') }}",
      objections: "={{ $fromAI('objections', 'Known objections or concerns, or empty string if none', 'string') }}",
      next_best_action: "={{ $fromAI('next_best_action', 'Best next action for WhatsApp AI, calling AI, or human consultant', 'string') }}",
      confidence: "={{ $fromAI('confidence', 'Confidence from 0 to 1 in the updated memory', 'number', 0.7) }}",
      updated_by: "whatsapp_ai_agent",
    }, [...toolSchemaBase, { id: "summary", displayName: "summary", type: "string", display: true }, { id: "structured_json", displayName: "structured_json", type: "string", display: true }, { id: "objections", displayName: "objections", type: "string", display: true }, { id: "next_best_action", displayName: "next_best_action", type: "string", display: true }, { id: "confidence", displayName: "confidence", type: "number", display: true }, { id: "updated_by", displayName: "updated_by", type: "string", display: true }], [2380, 280]),
    toolWorkflow("Escalate To Human", "Notify a human consultant and optionally pause AI. Use for high budget, negotiation, legal/loan complexity, angry lead, low confidence, human request, immediate callback request, or booked visit handoff.", "={{ $('Set Config').first().json.HUMAN_ESCALATION_WORKFLOW_ID }}", "Human: Escalation Router", {
      tenant_id: "={{ $('Build Agent Runtime Context').first().json.tenant_id }}",
      lead_id: "={{ $('Build Agent Runtime Context').first().json.lead_id }}",
      reason: "={{ $fromAI('reason', 'Clear reason the human should take over or be notified', 'string') }}",
      priority: "={{ $fromAI('priority', 'Priority: low, medium, high, or urgent', 'string') }}",
      context: "={{ $fromAI('context', 'JSON context for the consultant: summary, last message, requirement, budget, suggested next action', 'json') }}",
      pause_ai: "={{ $fromAI('pause_ai', 'Whether AI should pause for human takeover', 'boolean', true) }}",
    }, [...toolSchemaBase, { id: "reason", displayName: "reason", type: "string", display: true }, { id: "priority", displayName: "priority", type: "string", display: true }, { id: "context", displayName: "context", type: "json", display: true }, { id: "pause_ai", displayName: "pause_ai", type: "boolean", display: true }], [2580, 280]),
    structuredParser("Agent Decision Output Parser", agentDecisionSchema, [2780, 280]),
    nvidiaNimChatModel("NVIDIA NIM Fixer Model", "={{ $('Set Config').first().json.NIM_MODEL }}", 0, [2980, 280]),
    setFields("Prepare Lead Decision Patch", [
      { name: "status", value: "={{ $json.output.updated_lead_status || 'Needs Follow Up' }}" },
      { name: "score", value: "={{ $json.output.lead_score || 0 }}", type: "number" },
      { name: "updated_at", value: "={{ $now.toISO() }}" },
    ], [1800, 0]),
    sbUpdate("Update Lead Status", "leads", "={{ 'id=eq.' + $('Prepare Agent Input').first().json.lead_id }}", [2060, 0], { continueOnFail: true }),
    http("Update Shared Memory From Agent Output", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/memory-update' }}", "={{ { tenant_id: $('Prepare Agent Input').first().json.tenant_id, lead_id: $('Prepare Agent Input').first().json.lead_id, summary: $('Real Estate WhatsApp AI Agent').first().json.output.lead_summary, structured_json: $('Real Estate WhatsApp AI Agent').first().json.output.field_updates || {}, confidence: 0.75, updated_by: 'whatsapp_ai_agent_output' } }}", [2320, 0], internalHeaders(), { node: { continueOnFail: true } }),
    respond("Respond Decision", "={{ $('Real Estate WhatsApp AI Agent').first().json.output }}", 200, [2580, 0]),
  ];
  return workflow("AI: Lead Conversation Decision", nodes, [
    ["Webhook - Internal AI Decision", "Set Config"],
    ["Set Config", "Prepare Agent Input"],
    ["Prepare Agent Input", "Load Lead"],
    ["Load Lead", "Load Memory"],
    ["Load Memory", "Build Agent Runtime Context"],
    ["Build Agent Runtime Context", "Real Estate WhatsApp AI Agent"],
    ["NVIDIA NIM Chat Model", "Real Estate WhatsApp AI Agent", "ai_languageModel"],
    ["Lead Conversation Memory", "Real Estate WhatsApp AI Agent", "ai_memory"],
    ["Match Project Catalog", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Book Site Visit", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Send WhatsApp Message or Media", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Find Approved Project Media", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Update Shared Lead Memory", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Escalate To Human", "Real Estate WhatsApp AI Agent", "ai_tool"],
    ["Agent Decision Output Parser", "Real Estate WhatsApp AI Agent", "ai_outputParser"],
    ["NVIDIA NIM Fixer Model", "Agent Decision Output Parser", "ai_languageModel"],
    ["Real Estate WhatsApp AI Agent", "Prepare Lead Decision Patch"],
    ["Prepare Lead Decision Patch", "Update Lead Status"],
    ["Update Lead Status", "Update Shared Memory From Agent Output"],
    ["Update Shared Memory From Agent Output", "Respond Decision"],
  ], "Real WhatsApp advisor agent with OpenAI chat model, memory, structured output, and connected tool workflows for catalog matching, booking, WhatsApp/media sending, memory updates, and human escalation.");
}

function makeMemoryWorkflow() {
  const cfg = { ...baseConfig };
  const normalize = `const input = $input.first().json; const body = input.body || input; return [{ json: { ...body, tenant_id: body.tenant_id || "default_tenant" } }];`;
  const build = `
const req = $("Normalize Memory Request").first().json;
const existing = $("Load Existing Memory").first().json || {};
let reqStructured = req.structured_json || {};
if (typeof reqStructured === 'string') {
  try { reqStructured = reqStructured.trim() ? JSON.parse(reqStructured) : {}; } catch(e) { reqStructured = {}; }
}
const structured = { ...(existing.structured_json || {}), ...reqStructured };
return [{ json: {
  memory_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    industry: req.industry || existing.industry || "multi_vertical",
    structured_json: structured,
    summary: req.summary || existing.summary || "",
    objections: req.objections || existing.objections || null,
    last_recommendation: req.last_recommendation || existing.last_recommendation || null,
    next_best_action: req.next_best_action || existing.next_best_action || null,
    confidence: req.confidence || existing.confidence || 0.5,
    updated_by: req.updated_by || "workflow",
    updated_at: new Date().toISOString()
  },
  audit_row: {
    tenant_id: req.tenant_id,
    actor_type: "system",
    actor_id: "memory_workflow",
    action: "lead_memory.updated",
    entity_type: "lead_memory",
    entity_id: req.lead_id,
    before_json: existing,
    after_json: req,
    created_at: new Date().toISOString()
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Internal Memory Update", "internal/memory-update", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "summary", type: "string" },
      { name: "structured_json", type: "object" },
      { name: "objections", type: "string" },
      { name: "last_recommendation", type: "string" },
      { name: "next_best_action", type: "string" },
      { name: "confidence", type: "number" },
      { name: "updated_by", type: "string" },
    ], [0, 180]),
    code("Normalize Memory Request", normalize, [500, 0]),
    sbGetAll("Load Existing Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Memory Request').first().json.lead_id }}", [760, 0], 1, "", { alwaysOutputData: true }),
    code("Build Memory Upsert", build, [1020, 0]),
    code("Prepare Memory Create Row", compactRowFrom("$('Build Memory Upsert').first().json.memory_row"), [1280, -120]),
    sbCreate("Try Create Lead Memory", "lead_memory", [1540, -120], { continueOnFail: true }),
    code("Prepare Memory Update Row", compactRowFrom("$('Build Memory Upsert').first().json.memory_row"), [1800, -120]),
    sbUpdate("Update Lead Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Memory Request').first().json.lead_id }}", [2060, -120], { continueOnFail: true }),
    code("Prepare Audit Row", compactRowFrom("$('Build Memory Upsert').first().json.audit_row"), [1280, 120]),
    sbCreate("Create Audit Log", "audit_logs", [1540, 120], { continueOnFail: true }),
    respond("Respond Memory", "={{ { ok: true, lead_id: $('Normalize Memory Request').first().json.lead_id } }}", 200, [2320, 0]),
  ];
  return workflow("Memory: Update Lead Summary", nodes, [
    ["Webhook - Internal Memory Update", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Normalize Memory Request"],
    ["Normalize Memory Request", "Load Existing Memory"],
    ["Load Existing Memory", "Build Memory Upsert"],
    ["Build Memory Upsert", "Prepare Memory Create Row"],
    ["Prepare Memory Create Row", "Try Create Lead Memory"],
    ["Try Create Lead Memory", "Prepare Memory Update Row"],
    ["Prepare Memory Update Row", "Update Lead Memory"],
    ["Build Memory Upsert", "Prepare Audit Row"],
    ["Prepare Audit Row", "Create Audit Log"],
    ["Update Lead Memory", "Respond Memory"],
  ], "Shared memory writer using native Supabase nodes and an audit record.");
}

function makeCatalogWorkflow() {
  const cfg = { ...baseConfig };
  const match = `
const req = $("Normalize Catalog Request").first().json;
const items = $("Load Catalog Items").all().map(i => i.json);
const terms = JSON.stringify(req.requirements || req.context || "").toLowerCase();
const ranked = items.map(item => {
  const haystack = JSON.stringify(item).toLowerCase();
  let score = 0;
  for (const word of terms.split(/\\W+/).filter(w => w.length > 2)) if (haystack.includes(word)) score += 1;
  return { ...item, match_score: score };
}).sort((a,b) => b.match_score - a.match_score).slice(0, req.limit || 3);
return [{ json: { tenant_id: req.tenant_id, lead_id: req.lead_id, recommendations: ranked, requirements: req.requirements || req.context || {} } }];
`;
  const nodes = [
    webhook("Webhook - Internal Catalog Match", "internal/catalog-match", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "requirements", type: "object" },
      { name: "context", type: "object" },
      { name: "limit", type: "number" },
    ], [0, 180]),
    code("Normalize Catalog Request", `const input = $input.first().json; const body = input.body || input; return [{ json: body }];`, [500, 0]),
    sbGetAll("Load Catalog Items", "catalog_items", "={{ 'tenant_id=eq.' + $('Normalize Catalog Request').first().json.tenant_id + '&active=eq.true' }}", [760, 0], 100, "priority.desc"),
    code("Match Catalog", match, [1020, 0]),
    code("Prepare Recommendation Event Row", `const x = $json; return [{ json: { tenant_id: x.tenant_id, lead_id: x.lead_id, event_type: "catalog.recommendation.generated", payload: x, occurred_at: new Date().toISOString(), processed_at: new Date().toISOString(), status: "processed" } }];`, [1280, -100]),
    sbCreate("Create Recommendation Event", "events", [1540, -100], { continueOnFail: true }),
    respond("Respond Recommendations", "={{ $('Match Catalog').first().json }}", 200, [1800, 0]),
  ];
  return workflow("Catalog: Match Offers", nodes, [
    ["Webhook - Internal Catalog Match", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Normalize Catalog Request"],
    ["Normalize Catalog Request", "Load Catalog Items"],
    ["Load Catalog Items", "Match Catalog"],
    ["Match Catalog", "Prepare Recommendation Event Row"],
    ["Prepare Recommendation Event Row", "Create Recommendation Event"],
    ["Create Recommendation Event", "Respond Recommendations"],
  ], "Matches active catalog items for a lead and stores the recommendation event.");
}

function makeMediaLookupWorkflow() {
  const cfg = { ...baseConfig };
  const nodes = [
    webhook("Webhook - Internal Media Lookup", "internal/media-lookup", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "catalog_item_id", type: "string" },
      { name: "asset_type", type: "string" },
      { name: "language", type: "string" },
      { name: "query", type: "string" },
      { name: "limit", type: "number" },
    ], [0, 180]),
    setFields("Prepare Media Lookup", [
      { name: "tenant_id", value: "={{ ($json.body || $json).tenant_id || 'default_tenant' }}" },
      { name: "lead_id", value: "={{ ($json.body || $json).lead_id || '' }}" },
      { name: "catalog_item_id", value: "={{ ($json.body || $json).catalog_item_id || '' }}" },
      { name: "asset_type", value: "={{ ($json.body || $json).asset_type || '' }}" },
      { name: "language", value: "={{ ($json.body || $json).language || '' }}" },
      { name: "query", value: "={{ ($json.body || $json).query || '' }}" },
      { name: "limit", value: "={{ Number(($json.body || $json).limit || 3) }}", type: "number" },
    ], [500, 0]),
    sbGetAll(
      "Load Approved Media Assets",
      "media_assets",
      "={{ 'tenant_id=eq.' + $('Prepare Media Lookup').first().json.tenant_id + '&approval_status=eq.approved' + ($('Prepare Media Lookup').first().json.catalog_item_id ? '&catalog_item_id=eq.' + $('Prepare Media Lookup').first().json.catalog_item_id : '') + ($('Prepare Media Lookup').first().json.asset_type ? '&asset_type=eq.' + encodeURIComponent($('Prepare Media Lookup').first().json.asset_type) : '') + ($('Prepare Media Lookup').first().json.language ? '&language=eq.' + encodeURIComponent($('Prepare Media Lookup').first().json.language) : '') }}",
      [760, 0],
      "={{ $('Prepare Media Lookup').first().json.limit || 3 }}",
      "created_at.desc",
    ),
    respond("Respond Media Assets", "={{ { ok: true, query: $('Prepare Media Lookup').first().json, assets: $('Load Approved Media Assets').all().map(i => i.json) } }}", 200, [1020, 0]),
  ];
  return workflow("Media: Find Approved Assets", nodes, [
    ["Webhook - Internal Media Lookup", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Prepare Media Lookup"],
    ["Prepare Media Lookup", "Load Approved Media Assets"],
    ["Load Approved Media Assets", "Respond Media Assets"],
  ], "Tool workflow for the WhatsApp AI Agent to find approved brochures, images, floor plans, maps, videos, and price sheets from Supabase media_assets.");
}

function makeBookingWorkflow() {
  const cfg = { ...baseConfig };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const startsAt = body.starts_at || body.start_time || body.site_visit_at;
return [{ json: { ...body, booking_row: {
  tenant_id: body.tenant_id,
  lead_id: body.lead_id,
  booking_type: body.booking_type || "site_visit",
  catalog_item_id: body.catalog_item_id || null,
  staff_user_id: body.staff_user_id || null,
  branch_or_location: body.branch_or_location || body.location || null,
  starts_at: startsAt,
  ends_at: body.ends_at || null,
  status: "booked",
  confirmation_sent: false,
  reminder_sent: false,
  notes: body.notes || null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
}} }];
`;
  const nodes = [
    webhook("Webhook - Internal Booking Create", "internal/booking-create", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "booking_type", type: "string" },
      { name: "catalog_item_id", type: "string" },
      { name: "staff_user_id", type: "string" },
      { name: "branch_or_location", type: "string" },
      { name: "starts_at", type: "string" },
      { name: "ends_at", type: "string" },
      { name: "notes", type: "string" },
    ], [0, 180]),
    code("Normalize Booking Request", normalize, [500, 0]),
    code("Prepare Booking Row", compactRowFrom("$('Normalize Booking Request').first().json.booking_row"), [760, 0]),
    sbCreate("Create Booking", "bookings", [1020, 0]),
    code("Prepare Lead Booked Patch", `return [{ json: { status: "Booked", next_best_action: "Send reminder and ensure attendance", updated_at: new Date().toISOString() } }];`, [1280, -120]),
    sbUpdate("Mark Lead Booked", "leads", "={{ 'id=eq.' + $('Normalize Booking Request').first().json.lead_id }}", [1540, -120], { continueOnFail: true }),
    code("Prepare Booking Event Row", `return [{ json: { tenant_id: $('Normalize Booking Request').first().json.tenant_id, lead_id: $('Normalize Booking Request').first().json.lead_id, event_type: "booking.confirmed", payload: { request: $('Normalize Booking Request').first().json, booking: $('Create Booking').first().json }, occurred_at: new Date().toISOString(), processed_at: new Date().toISOString(), status: "processed" } }];`, [1280, 120]),
    sbCreate("Create Booking Event", "events", [1540, 120], { continueOnFail: true }),
    respond("Respond Booking", "={{ { ok: true, booking: $('Create Booking').first().json } }}", 200, [1800, 0]),
  ];
  return workflow("Booking: Create Appointment or Site Visit", nodes, [
    ["Webhook - Internal Booking Create", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Normalize Booking Request"],
    ["Normalize Booking Request", "Prepare Booking Row"],
    ["Prepare Booking Row", "Create Booking"],
    ["Create Booking", "Prepare Lead Booked Patch"],
    ["Prepare Lead Booked Patch", "Mark Lead Booked"],
    ["Create Booking", "Prepare Booking Event Row"],
    ["Prepare Booking Event Row", "Create Booking Event"],
    ["Create Booking Event", "Respond Booking"],
  ], "Creates appointments/site visits and marks the lead booked using native Supabase nodes.");
}

function makeFollowupWorkflow() {
  const cfg = { ...baseConfig, AI_CALL_SCORE_THRESHOLD: 65 };
  const decide = `
const task = $("Load Due Follow Ups").first().json;
const lead = $input.first().json || {};
const threshold = Number($("Set Config").first().json.AI_CALL_SCORE_THRESHOLD || 65);
const hasWindow = lead.whatsapp_window_expires_at && new Date(lead.whatsapp_window_expires_at) > new Date();
const shouldCall = !hasWindow && Number(lead.score || 0) >= threshold;
const shouldSendWhatsapp = hasWindow && !lead.opt_out;
return [{ json: {
  ...task,
  lead,
  should_call: shouldCall,
  should_send_whatsapp: shouldSendWhatsapp,
  task_patch: {
    status: "attempted",
    attempt_count: Number(task.attempt_count || 0) + 1,
    attempted_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}}];
`;
  const nodes = [
    schedule("Schedule - Every 15 Minutes", [0, 0]),
    setConfig(cfg, [240, 0]),
    sbGetAll("Load Due Follow Ups", "follow_up_tasks", "={{ 'status=eq.open&due_at=lte.' + encodeURIComponent(new Date().toISOString()) }}", [500, 0], 50, "due_at.asc"),
    sbGetAll("Load Lead For Task", "leads", "={{ 'id=eq.' + $json.lead_id }}", [760, 0], 1),
    code("Decide Follow Up Action", decide, [1020, 0]),
    ifNode("Queue Call?", "={{ $json.should_call }}", "true", true, [1280, -80]),
    http("Queue AI Call", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/bolna-call-trigger' }}", "={{ { tenant_id: $json.tenant_id, lead_id: $json.lead_id, reason: 'no_reply_followup', context: $json } }}", [1540, -180], internalHeaders()),
    ifNode("Send WhatsApp?", "={{ $json.should_send_whatsapp }}", "true", true, [1540, 80]),
    http("Send Follow Up WhatsApp", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/send-whatsapp' }}", "={{ { tenant_id: $json.tenant_id, lead_id: $json.lead_id, to: $json.lead.phone, type: 'text', text: 'Just checking in. Would you like me to help book a visit or appointment?' } }}", [1800, 80], internalHeaders()),
    code("Prepare Task Patch After Call", compactRowFrom("$('Decide Follow Up Action').first().json.task_patch"), [1800, -180]),
    sbUpdate("Update Follow Up Task After Call", "follow_up_tasks", "={{ 'id=eq.' + $('Decide Follow Up Action').first().json.id }}", [2060, -180], { continueOnFail: true }),
    code("Prepare Task Patch After WhatsApp", compactRowFrom("$('Decide Follow Up Action').first().json.task_patch"), [2060, 80]),
    sbUpdate("Update Follow Up Task After WhatsApp", "follow_up_tasks", "={{ 'id=eq.' + $('Decide Follow Up Action').first().json.id }}", [2320, 80], { continueOnFail: true }),
  ];
  return workflow("FollowUp: No Reply Scheduler", nodes, [
    ["Schedule - Every 15 Minutes", "Set Config"],
    ["Set Config", "Load Due Follow Ups"],
    ["Load Due Follow Ups", "Load Lead For Task"],
    ["Load Lead For Task", "Decide Follow Up Action"],
    ["Decide Follow Up Action", "Queue Call?"],
    ["Queue Call?", "Queue AI Call", 0],
    ["Queue AI Call", "Prepare Task Patch After Call"],
    ["Prepare Task Patch After Call", "Update Follow Up Task After Call"],
    ["Queue Call?", "Send WhatsApp?", 1],
    ["Send WhatsApp?", "Send Follow Up WhatsApp", 0],
    ["Send Follow Up WhatsApp", "Prepare Task Patch After WhatsApp"],
    ["Prepare Task Patch AfterWhatsApp", "Update Follow Up Task After WhatsApp"],
  ].map(edge => edge[0] === "Prepare Task Patch AfterWhatsApp" ? ["Prepare Task Patch After WhatsApp", edge[1], edge[2]] : edge), "Scheduled follow-up workflow that decides between AI call and WhatsApp follow-up, then updates the task in Supabase.");
}

function makeCallTriggerWorkflow() {
  const cfg = {
    ...baseConfig,
    BOLNA_API_KEY: "replace_me",
    BOLNA_AGENT_ID: "replace_me",
    BOLNA_API_BASE_URL: "https://api.bolna.ai",
    BOLNA_OUTBOUND_CALL_PATH: "call",
    BOLNA_FROM_PHONE_NUMBER: "replace_me_optional",
    BOLNA_DEFAULT_TIMEZONE: "Asia/Kolkata",
    BOLNA_CATALOG_TOOL_PATH: "bolna/tools/catalog-search",
    BOLNA_BOOKING_TOOL_PATH: "bolna/tools/book-site-visit",
    BOLNA_TRANSFER_TOOL_PATH: "bolna/tools/handoff-transfer",
  };
  const build = `
const req = $("Normalize Call Request").first().json;
const lead = $("Load Lead").first().json || {};
const memory = $("Load Memory").first().json || {};
const config = $("Set Config").first().json;
const summary = memory.summary || "";
const structured = memory.structured_json || {};
const promptContext = { lead, memory, reason: req.reason, whatsapp_context: req.context || {} };
const userData = {
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  customer_name: lead.name || req.name || "",
  customer_phone: req.phone || lead.phone || "",
  lead_status: lead.status || "",
  lead_score: String(lead.score ?? ""),
  lead_source: lead.source || "",
  lead_summary: summary,
  next_best_action: memory.next_best_action || lead.next_best_action || "",
  objections: memory.objections || "",
  requirement_json: JSON.stringify(structured),
  whatsapp_context_json: JSON.stringify(req.context || {}),
  call_reason: req.reason || "no_reply_followup",
  timezone: req.timezone || config.BOLNA_DEFAULT_TIMEZONE,
  catalog_tool_url: \`\${config.N8N_PUBLIC_BASE_URL}/webhook/\${config.BOLNA_CATALOG_TOOL_PATH}\`,
  booking_tool_url: \`\${config.N8N_PUBLIC_BASE_URL}/webhook/\${config.BOLNA_BOOKING_TOOL_PATH}\`,
  transfer_tool_url: \`\${config.N8N_PUBLIC_BASE_URL}/webhook/\${config.BOLNA_TRANSFER_TOOL_PATH}\`
};
const payload = {
  agent_id: config.BOLNA_AGENT_ID,
  recipient_phone_number: req.phone || lead.phone,
  user_data: userData
};
if (req.from_phone_number || config.BOLNA_FROM_PHONE_NUMBER !== "replace_me_optional") payload.from_phone_number = req.from_phone_number || config.BOLNA_FROM_PHONE_NUMBER;
if (req.scheduled_at) payload.scheduled_at = req.scheduled_at;
if (req.agent_data) payload.agent_data = req.agent_data;
if (req.retry_config) payload.retry_config = req.retry_config;
return [{ json: {
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  phone: req.phone || lead.phone,
  prompt_context: promptContext,
  bolna_payload: payload
}}];
`;
  const parse = `
const response = $input.first().json;
const built = $("Build Bolna Call").first().json;
const providerId = response.execution_id || response.id || response.call_id || null;
return [{ json: {
  tenant_id: built.tenant_id,
  lead_id: built.lead_id,
  provider_response: response,
  call_row: {
    tenant_id: built.tenant_id,
    lead_id: built.lead_id,
    provider: "bolna",
    provider_call_id: providerId,
    direction: "outbound",
    status: "queued",
    phone_to: built.phone,
    raw_payload: response,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  event_row: {
    tenant_id: built.tenant_id,
    lead_id: built.lead_id,
    event_type: "call.queued",
    provider: "bolna",
    provider_event_id: providerId,
    payload: response,
    occurred_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    status: "processed"
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Internal Bolna Call", "internal/bolna-call-trigger", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Call Request", `const input = $input.first().json; const body = input.body || input; return [{ json: body }];`, [500, 0]),
    sbGetAll("Load Lead", "leads", "={{ 'id=eq.' + $('Normalize Call Request').first().json.lead_id }}", [760, -120], 1),
    sbGetAll("Load Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Call Request').first().json.lead_id }}", [760, 100], 1),
    code("Build Bolna Call", build, [1020, 0]),
    http("Bolna Create Outbound Call", "POST", "={{ $('Set Config').first().json.BOLNA_API_BASE_URL + '/' + $('Set Config').first().json.BOLNA_OUTBOUND_CALL_PATH }}", "={{ $json.bolna_payload }}", [1280, 0], bolnaHeaders()),
    code("Parse Bolna Response", parse, [1540, 0]),
    code("Prepare Call Row", compactRowFrom("$('Parse Bolna Response').first().json.call_row"), [1800, -120]),
    sbCreate("Create Queued Call", "calls", [2060, -120], { continueOnFail: true }),
    code("Prepare Call Queued Event Row", compactRowFrom("$('Parse Bolna Response').first().json.event_row"), [1800, 100]),
    sbCreate("Create Call Queued Event", "events", [2060, 100], { continueOnFail: true }),
    respond("Respond Call Queued", "={{ { ok: true, provider_response: $('Parse Bolna Response').first().json.provider_response } }}", 200, [2320, 0]),
  ];
  return workflow("Voice: Queue Bolna Outbound Call", nodes, [
    ["Webhook - Internal Bolna Call", "Set Config"],
    ["Set Config", "Normalize Call Request"],
    ["Normalize Call Request", "Load Lead"],
    ["Normalize Call Request", "Load Memory"],
    ["Load Memory", "Build Bolna Call"],
    ["Build Bolna Call", "Bolna Create Outbound Call"],
    ["Bolna Create Outbound Call", "Parse Bolna Response"],
    ["Parse Bolna Response", "Prepare Call Row"],
    ["Prepare Call Row", "Create Queued Call"],
    ["Parse Bolna Response", "Prepare Call Queued Event Row"],
    ["Prepare Call Queued Event Row", "Create Call Queued Event"],
    ["Create Call Queued Event", "Respond Call Queued"],
  ], "Queues Bolna outbound calls using the shared lead context and stores call/event rows in Supabase.");
}

function makeBolnaResultWorkflow() {
  const cfg = { ...baseConfig };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const executionId = body.execution_id || body.call_id || body.id;
const status = body.status || body.call_status || "updated";
const normalizedStatus = String(status).toLowerCase().replace(/_/g, "-");
const userData = body.user_data || body.metadata?.user_data || {};
const isFinal = ["completed", "failed", "no-answer", "busy", "ended", "error", "cancelled"].includes(normalizedStatus);
return [{ json: {
  tenant_id: body.tenant_id || userData.tenant_id || "default_tenant",
  lead_id: body.lead_id || userData.lead_id || userData.lead?.id || null,
  execution_id: executionId,
  provider_event_id: body.event_id || executionId || \`bolna:\${Date.now()}\`,
  status,
  is_final: isFinal,
  raw_payload: body,
  call_patch: {
    status,
    ended_at: isFinal ? new Date().toISOString() : null,
    duration_seconds: body.duration_seconds || body.call_duration || null,
    transcript: body.transcript || body.conversation_transcript || null,
    summary: body.summary || body.call_summary || body.extracted_data?.summary || null,
    recording_url: body.recording_url || body.recording || body.recording_file_url || null,
    extracted_json: body.extracted_json || body.extracted_data || body.analysis || body.extractions || null,
    next_action: body.next_action || body.extracted_data?.next_action || null,
    raw_payload: body,
    updated_at: new Date().toISOString()
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Bolna Call Events", "bolna/call-events", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Bolna Event", normalize, [500, 0]),
    code("Prepare Bolna Webhook Row", `const x = $('Normalize Bolna Event').first().json; return [{ json: { provider: "bolna", tenant_id: x.tenant_id, idempotency_key: x.provider_event_id, raw_payload: x.raw_payload, received_at: new Date().toISOString(), status: "received" } }];`, [760, -180]),
    sbCreate("Create Bolna Webhook Delivery", "webhook_deliveries", [1020, -180], { continueOnFail: true }),
    code("Prepare Call Result Patch", compactRowFrom("$('Normalize Bolna Event').first().json.call_patch"), [760, 20]),
    sbUpdate("Update Call By Provider Id", "calls", "={{ 'provider_call_id=eq.' + $('Normalize Bolna Event').first().json.execution_id }}", [1020, 20], { continueOnFail: true }),
    ifNode("Is Final Call Event?", "={{ $('Normalize Bolna Event').first().json.is_final }}", "true", true, [1280, 20]),
    http("Update Shared Memory From Call", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/memory-update' }}", "={{ { tenant_id: $('Normalize Bolna Event').first().json.tenant_id, lead_id: $('Normalize Bolna Event').first().json.lead_id, summary: $('Normalize Bolna Event').first().json.call_patch.summary, structured_json: { call_result: $('Normalize Bolna Event').first().json.call_patch.extracted_json }, next_best_action: $('Normalize Bolna Event').first().json.call_patch.next_action, updated_by: 'voice_ai' } }}", [1540, -80], internalHeaders()),
    code("Prepare Call Event Row", `const x = $('Normalize Bolna Event').first().json; return [{ json: { tenant_id: x.tenant_id, lead_id: x.lead_id, event_type: x.is_final ? "call.completed" : "call.status.updated", provider: "bolna", provider_event_id: x.provider_event_id, payload: x.raw_payload, occurred_at: new Date().toISOString(), processed_at: new Date().toISOString(), status: "processed" } }];`, [1540, 120]),
    sbCreate("Create Call Event", "events", [1800, 120], { continueOnFail: true }),
    respond("Respond Bolna Event", "={{ { ok: true } }}", 200, [2060, 20]),
  ];
  return workflow("Voice: Process Bolna Call Webhook", nodes, [
    ["Webhook - Bolna Call Events", "Set Config"],
    ["Set Config", "Normalize Bolna Event"],
    ["Normalize Bolna Event", "Prepare Bolna Webhook Row"],
    ["Prepare Bolna Webhook Row", "Create Bolna Webhook Delivery"],
    ["Normalize Bolna Event", "Prepare Call Result Patch"],
    ["Prepare Call Result Patch", "Update Call By Provider Id"],
    ["Update Call By Provider Id", "Is Final Call Event?"],
    ["Is Final Call Event?", "Update Shared Memory From Call", 0],
    ["Is Final Call Event?", "Prepare Call Event Row", 1],
    ["Update Shared Memory From Call", "Prepare Call Event Row"],
    ["Prepare Call Event Row", "Create Call Event"],
    ["Create Call Event", "Respond Bolna Event"],
  ], "Receives Bolna result webhooks, updates calls with native Supabase nodes, and refreshes shared lead memory.");
}

function makeBolnaCatalogToolWorkflow() {
  const cfg = { ...baseConfig, BOLNA_TOOL_TOKEN: "replace_me", DEFAULT_CATALOG_LIMIT: 3 };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const headers = input.headers || {};
const config = $("Set Config").first().json;
const suppliedToken = headers["x-internal-token"] || headers["X-Internal-Token"] || headers.authorization?.replace(/^Bearer\\s+/i, "") || body.internal_token || "";
const expectedToken = String(config.BOLNA_TOOL_TOKEN || config.INTERNAL_WORKFLOW_TOKEN || "").trim();
const enforceToken = expectedToken && !["replace_me", "replace_me_optional"].includes(expectedToken);
const userData = body.user_data || body.userData || body.metadata?.user_data || {};
const params = body.parameters || body.arguments || body;
const tenantId = params.tenant_id || body.tenant_id || userData.tenant_id || "default_tenant";
const leadId = params.lead_id || body.lead_id || userData.lead_id || null;
const limit = Math.max(1, Math.min(Number(params.limit || config.DEFAULT_CATALOG_LIMIT || 3), 5));
const query = params.query || params.search_query || params.requirement || "";
return [{ json: {
  authorized: !enforceToken || suppliedToken === expectedToken,
  tenant_id: tenantId,
  lead_id: leadId,
  query,
  location: params.location || "",
  budget: params.budget || "",
  bhk: params.bhk || params.property_type || "",
  purpose: params.purpose || "",
  timeline: params.timeline || "",
  call_sid: params.call_sid || body.call_sid || userData.call_sid || "",
  execution_id: params.execution_id || body.execution_id || userData.execution_id || "",
  limit,
  raw_payload: body
}}];
`;
  const build = `
const req = $("Normalize Voice Catalog Tool Request").first().json;
const lead = $("Load Voice Tool Lead").first().json || {};
const memory = $("Load Voice Tool Memory").first().json || {};
const items = $("Load Voice Catalog Items").all().map(i => i.json).filter(i => i && i.id);
const requirementText = [
  req.query,
  req.location,
  req.budget,
  req.bhk,
  req.purpose,
  req.timeline,
  memory.summary,
  JSON.stringify(memory.structured_json || {})
].filter(Boolean).join(" ").toLowerCase();
const words = Array.from(new Set(requirementText.split(/\\W+/).filter(w => w.length > 2)));
const ranked = items.map(item => {
  const haystack = JSON.stringify(item).toLowerCase();
  let score = Number(item.priority || 0);
  for (const word of words) if (haystack.includes(word)) score += 2;
  if (req.location && String(item.location || "").toLowerCase().includes(String(req.location).toLowerCase())) score += 8;
  if (req.bhk && haystack.includes(String(req.bhk).toLowerCase())) score += 4;
  return { ...item, voice_match_score: score };
}).sort((a, b) => b.voice_match_score - a.voice_match_score).slice(0, req.limit || 3);
const recommendations = ranked.map((item, index) => ({
  rank: index + 1,
  catalog_item_id: item.id,
  name: item.name,
  item_type: item.item_type,
  location: item.location || "",
  price_label: item.price_text || "",
  short_description: item.description || "",
  attributes: item.attributes || {},
  fit_reason: item.location
    ? \`\${item.name} matches the lead context around \${item.location}.\`
    : \`\${item.name} matches the lead context from the catalog.\`,
  site_visit_pitch: item.location
    ? \`You can offer a site visit for \${item.name} at \${item.location}.\`
    : \`You can offer a site visit or appointment for \${item.name}.\`
}));
const suggestedScript = recommendations.length
  ? \`I found \${recommendations.length} relevant option\${recommendations.length > 1 ? "s" : ""}. Lead with \${recommendations[0].name}\${recommendations[0].location ? " in " + recommendations[0].location : ""} and ask if they can visit this weekend.\`
  : "No active catalog match was found. Ask one more qualifier and offer a human consultant for exact options.";
const response = {
  ok: true,
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  query: {
    text: req.query,
    location: req.location,
    budget: req.budget,
    bhk: req.bhk,
    purpose: req.purpose,
    timeline: req.timeline
  },
  lead_context: {
    name: lead.name || "",
    status: lead.status || "",
    summary: memory.summary || ""
  },
  recommendations,
  suggested_script: suggestedScript,
  safety_note: "Use only these catalog facts. Do not invent price, availability, discount, legal, loan, or possession details."
};
return [{ json: {
  ...response,
  event_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    event_type: "voice.catalog.search",
    provider: "bolna",
    provider_event_id: req.execution_id || req.call_sid || \`bolna-tool:\${Date.now()}\`,
    payload: response,
    occurred_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    status: "processed"
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Bolna Catalog Tool", "bolna/tools/catalog-search", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Voice Catalog Tool Request", normalize, [500, 0]),
    ifNode("Authorized Voice Catalog Tool?", "={{ $json.authorized }}", "true", true, [760, 0]),
    respond("Respond Unauthorized Catalog Tool", "={{ { ok: false, error: 'unauthorized' } }}", 401, [1020, 180]),
    sbGetAll("Load Voice Tool Lead", "leads", "={{ 'id=eq.' + $('Normalize Voice Catalog Tool Request').first().json.lead_id }}", [1020, -160], 1, "", { alwaysOutputData: true }),
    sbGetAll("Load Voice Tool Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Voice Catalog Tool Request').first().json.lead_id }}", [1280, -160], 1, "", { alwaysOutputData: true }),
    sbGetAll("Load Voice Catalog Items", "catalog_items", "={{ 'tenant_id=eq.' + $('Normalize Voice Catalog Tool Request').first().json.tenant_id + '&active=eq.true' }}", [1540, -160], 100, "priority.desc", { alwaysOutputData: true }),
    code("Build Voice Catalog Response", build, [1800, -160]),
    code("Prepare Voice Catalog Event Row", compactRowFrom("$('Build Voice Catalog Response').first().json.event_row"), [2060, -260]),
    sbCreate("Create Voice Catalog Event", "events", [2320, -260], { continueOnFail: true }),
    respond("Respond Voice Catalog Matches", "={{ { ok: $('Build Voice Catalog Response').first().json.ok, tenant_id: $('Build Voice Catalog Response').first().json.tenant_id, lead_id: $('Build Voice Catalog Response').first().json.lead_id, query: $('Build Voice Catalog Response').first().json.query, lead_context: $('Build Voice Catalog Response').first().json.lead_context, recommendations: $('Build Voice Catalog Response').first().json.recommendations, suggested_script: $('Build Voice Catalog Response').first().json.suggested_script, safety_note: $('Build Voice Catalog Response').first().json.safety_note } }}", 200, [2580, -160]),
  ];
  return workflow("Voice Tool: Search Catalog For Call", nodes, [
    ["Webhook - Bolna Catalog Tool", "Set Config"],
    ["Set Config", "Normalize Voice Catalog Tool Request"],
    ["Normalize Voice Catalog Tool Request", "Authorized Voice Catalog Tool?"],
    ["Authorized Voice Catalog Tool?", "Load Voice Tool Lead", 0],
    ["Authorized Voice Catalog Tool?", "Respond Unauthorized Catalog Tool", 1],
    ["Load Voice Tool Lead", "Load Voice Tool Memory"],
    ["Load Voice Tool Memory", "Load Voice Catalog Items"],
    ["Load Voice Catalog Items", "Build Voice Catalog Response"],
    ["Build Voice Catalog Response", "Prepare Voice Catalog Event Row"],
    ["Prepare Voice Catalog Event Row", "Create Voice Catalog Event"],
    ["Create Voice Catalog Event", "Respond Voice Catalog Matches"],
  ], "Bolna live custom-function endpoint that searches active catalog items, returns safe spoken recommendations, and logs the search.");
}

function makeBolnaBookingToolWorkflow() {
  const cfg = { ...baseConfig, BOLNA_TOOL_TOKEN: "replace_me" };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const headers = input.headers || {};
const config = $("Set Config").first().json;
const suppliedToken = headers["x-internal-token"] || headers["X-Internal-Token"] || headers.authorization?.replace(/^Bearer\\s+/i, "") || body.internal_token || "";
const expectedToken = String(config.BOLNA_TOOL_TOKEN || config.INTERNAL_WORKFLOW_TOKEN || "").trim();
const enforceToken = expectedToken && !["replace_me", "replace_me_optional"].includes(expectedToken);
const userData = body.user_data || body.userData || body.metadata?.user_data || {};
const params = body.parameters || body.arguments || body;
const tenantId = params.tenant_id || body.tenant_id || userData.tenant_id || "default_tenant";
const leadId = params.lead_id || body.lead_id || userData.lead_id || null;
const startsAt = params.starts_at || params.site_visit_at || params.appointment_at || [params.date, params.time].filter(Boolean).join(" ");
const branch = params.branch_or_location || params.location || params.project_name || "";
const readyToBook = Boolean(leadId && startsAt && (params.confirmed === true || params.confirmed === "true" || params.lead_confirmed === true || params.lead_confirmed === "true"));
return [{ json: {
  authorized: !enforceToken || suppliedToken === expectedToken,
  ready_to_book: readyToBook,
  tenant_id: tenantId,
  lead_id: leadId,
  booking_type: params.booking_type || "site_visit",
  catalog_item_id: params.catalog_item_id || null,
  project_name: params.project_name || "",
  branch_or_location: branch || null,
  starts_at: startsAt || null,
  ends_at: params.ends_at || null,
  notes: params.notes || params.summary || "Booked by Bolna voice AI during live call",
  call_sid: params.call_sid || body.call_sid || userData.call_sid || "",
  execution_id: params.execution_id || body.execution_id || userData.execution_id || "",
  customer_name: params.customer_name || userData.customer_name || "",
  customer_phone: params.customer_phone || userData.customer_phone || body.customer_phone || "",
  raw_payload: body
}}];
`;
  const response = `
const req = $("Normalize Voice Booking Tool Request").first().json;
const booking = $("Create Voice Site Visit Booking").first().json || {};
const when = req.starts_at || "the confirmed slot";
const where = req.branch_or_location || req.project_name || "the selected project";
const confirmationText = \`Your site visit is booked for \${when} at \${where}. The team will also share the confirmation on WhatsApp.\`;
const response = {
  ok: true,
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  booking_id: booking.id || "",
  booking,
  confirmation_text: confirmationText,
  whatsapp_followup_required: true
};
return [{ json: {
  ...response,
  event_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    event_type: "voice.booking.created",
    provider: "bolna",
    provider_event_id: req.execution_id || req.call_sid || \`bolna-booking:\${Date.now()}\`,
    payload: { request: req, response },
    occurred_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    status: "processed"
  },
  memory_update: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    summary: \`Voice AI booked a site visit for \${when} at \${where}.\`,
    structured_json: { voice_booking: { booking_id: booking.id || "", starts_at: req.starts_at, location: where, call_sid: req.call_sid } },
    next_best_action: "Send WhatsApp confirmation and ensure consultant follows up before the visit.",
    updated_by: "voice_ai"
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Bolna Booking Tool", "bolna/tools/book-site-visit", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Voice Booking Tool Request", normalize, [500, 0]),
    ifNode("Authorized Voice Booking Tool?", "={{ $json.authorized }}", "true", true, [760, 0]),
    respond("Respond Unauthorized Booking Tool", "={{ { ok: false, error: 'unauthorized' } }}", 401, [1020, 220]),
    ifNode("Ready To Book Site Visit?", "={{ $json.ready_to_book }}", "true", true, [1020, -80]),
    respond("Respond Missing Booking Confirmation", "={{ { ok: false, error: 'missing_confirmed_slot', message: 'Ask the lead to confirm the exact visit date/time before booking.' } }}", 200, [1280, 100]),
    code("Prepare Voice Booking Row", `const req = $('Normalize Voice Booking Tool Request').first().json; return [{ json: { tenant_id: req.tenant_id, lead_id: req.lead_id, booking_type: req.booking_type, catalog_item_id: req.catalog_item_id, branch_or_location: req.branch_or_location, starts_at: req.starts_at, ends_at: req.ends_at, status: "booked", confirmation_sent: false, reminder_sent: false, notes: [req.notes, req.project_name ? "Project: " + req.project_name : "", req.call_sid ? "Bolna call_sid: " + req.call_sid : ""].filter(Boolean).join("\\n"), created_at: new Date().toISOString(), updated_at: new Date().toISOString() } }];`, [1280, -180]),
    sbCreate("Create Voice Site Visit Booking", "bookings", [1540, -180]),
    code("Prepare Voice Lead Booked Patch", `return [{ json: { status: "Booked", next_best_action: "Send WhatsApp confirmation and consultant reminder for booked site visit", updated_at: new Date().toISOString() } }];`, [1800, -300]),
    sbUpdate("Mark Voice Lead Booked", "leads", "={{ 'id=eq.' + $('Normalize Voice Booking Tool Request').first().json.lead_id }}", [2060, -300], { continueOnFail: true }),
    code("Build Voice Booking Response", response, [1800, -80]),
    code("Prepare Voice Booking Event Row", compactRowFrom("$('Build Voice Booking Response').first().json.event_row"), [2060, -80]),
    sbCreate("Create Voice Booking Event", "events", [2320, -80], { continueOnFail: true }),
    http("Update Memory From Voice Booking", "POST", "={{ $('Set Config').first().json.N8N_PUBLIC_BASE_URL + '/webhook/internal/memory-update' }}", "={{ $('Build Voice Booking Response').first().json.memory_update }}", [2320, -260], internalHeaders(), { node: { continueOnFail: true } }),
    respond("Respond Voice Booking Confirmed", "={{ { ok: $('Build Voice Booking Response').first().json.ok, tenant_id: $('Build Voice Booking Response').first().json.tenant_id, lead_id: $('Build Voice Booking Response').first().json.lead_id, booking_id: $('Build Voice Booking Response').first().json.booking_id, booking: $('Build Voice Booking Response').first().json.booking, confirmation_text: $('Build Voice Booking Response').first().json.confirmation_text, whatsapp_followup_required: $('Build Voice Booking Response').first().json.whatsapp_followup_required } }}", 200, [2580, -80]),
  ];
  return workflow("Voice Tool: Book Site Visit From Call", nodes, [
    ["Webhook - Bolna Booking Tool", "Set Config"],
    ["Set Config", "Normalize Voice Booking Tool Request"],
    ["Normalize Voice Booking Tool Request", "Authorized Voice Booking Tool?"],
    ["Authorized Voice Booking Tool?", "Ready To Book Site Visit?", 0],
    ["Authorized Voice Booking Tool?", "Respond Unauthorized Booking Tool", 1],
    ["Ready To Book Site Visit?", "Prepare Voice Booking Row", 0],
    ["Ready To Book Site Visit?", "Respond Missing Booking Confirmation", 1],
    ["Prepare Voice Booking Row", "Create Voice Site Visit Booking"],
    ["Create Voice Site Visit Booking", "Prepare Voice Lead Booked Patch"],
    ["Prepare Voice Lead Booked Patch", "Mark Voice Lead Booked"],
    ["Create Voice Site Visit Booking", "Build Voice Booking Response"],
    ["Build Voice Booking Response", "Prepare Voice Booking Event Row"],
    ["Prepare Voice Booking Event Row", "Create Voice Booking Event"],
    ["Build Voice Booking Response", "Update Memory From Voice Booking"],
    ["Create Voice Booking Event", "Respond Voice Booking Confirmed"],
  ], "Bolna live custom-function endpoint that writes a confirmed site visit/appointment to Supabase before returning call-safe confirmation text.");
}

function makeBolnaTransferToolWorkflow() {
  const cfg = { ...baseConfig, BOLNA_TOOL_TOKEN: "replace_me", HUMAN_ALERT_WEBHOOK_URL: "replace_me_optional" };
  const normalize = `
const input = $input.first().json;
const body = input.body || input;
const headers = input.headers || {};
const config = $("Set Config").first().json;
const suppliedToken = headers["x-internal-token"] || headers["X-Internal-Token"] || headers.authorization?.replace(/^Bearer\\s+/i, "") || body.internal_token || "";
const expectedToken = String(config.BOLNA_TOOL_TOKEN || config.INTERNAL_WORKFLOW_TOKEN || "").trim();
const enforceToken = expectedToken && !["replace_me", "replace_me_optional"].includes(expectedToken);
const preCall = body.pre_call_webhook_param || body.pre_call_params || {};
const userData = body.user_data || body.userData || body.metadata?.user_data || {};
const params = body.parameters || body.arguments || body;
const tenantId = params.tenant_id || preCall.tenant_id || body.tenant_id || userData.tenant_id || "default_tenant";
const leadId = params.lead_id || preCall.lead_id || body.lead_id || userData.lead_id || null;
return [{ json: {
  authorized: !enforceToken || suppliedToken === expectedToken,
  tenant_id: tenantId,
  lead_id: leadId,
  reason: params.reason || preCall.reason || body.reason || "Voice transfer requested",
  summary: params.summary || preCall.summary || body.summary || "",
  priority: params.priority || preCall.priority || "urgent",
  call_transfer_number: params.call_transfer_number || preCall.call_transfer_number || body.call_transfer_number || "",
  call_sid: params.call_sid || preCall.call_sid || body.call_sid || userData.call_sid || "",
  execution_id: params.execution_id || body.execution_id || userData.execution_id || "",
  customer_phone: params.customer_phone || userData.customer_phone || body.customer_phone || "",
  raw_payload: body
}}];
`;
  const build = `
const req = $("Normalize Voice Transfer Tool Request").first().json;
const lead = $("Load Transfer Lead").first().json || {};
const memory = $("Load Transfer Memory").first().json || {};
const context = {
  source: "bolna_live_transfer",
  reason: req.reason,
  summary: req.summary,
  call_sid: req.call_sid,
  execution_id: req.execution_id,
  call_transfer_number: req.call_transfer_number,
  customer_phone: req.customer_phone,
  lead,
  memory
};
return [{ json: {
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  alert_payload: context,
  escalation_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    reason: req.reason,
    priority: req.priority || "urgent",
    status: "open",
    payload: context,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  lead_patch: {
    status: "Human Takeover",
    ai_paused: true,
    next_best_action: "Human consultant should join or call back after Bolna transfer request",
    updated_at: new Date().toISOString()
  },
  event_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    event_type: "voice.transfer.requested",
    provider: "bolna",
    provider_event_id: req.execution_id || req.call_sid || \`bolna-transfer:\${Date.now()}\`,
    payload: context,
    occurred_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    status: "processed"
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Bolna Transfer Tool", "bolna/tools/handoff-transfer", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Voice Transfer Tool Request", normalize, [500, 0]),
    ifNode("Authorized Voice Transfer Tool?", "={{ $json.authorized }}", "true", true, [760, 0]),
    respond("Respond Unauthorized Transfer Tool", "={{ { ok: false, error: 'unauthorized' } }}", 401, [1020, 200]),
    sbGetAll("Load Transfer Lead", "leads", "={{ 'id=eq.' + $('Normalize Voice Transfer Tool Request').first().json.lead_id }}", [1020, -160], 1, "", { alwaysOutputData: true }),
    sbGetAll("Load Transfer Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Voice Transfer Tool Request').first().json.lead_id }}", [1280, -160], 1, "", { alwaysOutputData: true }),
    code("Build Voice Transfer Handoff", build, [1540, -160]),
    code("Prepare Voice Transfer Escalation Row", compactRowFrom("$('Build Voice Transfer Handoff').first().json.escalation_row"), [1800, -320]),
    sbCreate("Create Voice Transfer Escalation", "escalations", [2060, -320], { continueOnFail: true }),
    code("Prepare Voice Transfer Lead Patch", compactRowFrom("$('Build Voice Transfer Handoff').first().json.lead_patch"), [1800, -120]),
    sbUpdate("Pause Lead For Voice Transfer", "leads", "={{ 'id=eq.' + $('Build Voice Transfer Handoff').first().json.lead_id }}", [2060, -120], { continueOnFail: true }),
    code("Prepare Voice Transfer Event Row", compactRowFrom("$('Build Voice Transfer Handoff').first().json.event_row"), [1800, 80]),
    sbCreate("Create Voice Transfer Event", "events", [2060, 80], { continueOnFail: true }),
    http("Notify Human Before Voice Transfer", "POST", "={{ $('Set Config').first().json.HUMAN_ALERT_WEBHOOK_URL }}", "={{ $('Build Voice Transfer Handoff').first().json.alert_payload }}", [2320, -120], [{ name: "Content-Type", value: "application/json" }], { node: { continueOnFail: true } }),
    respond("Respond Voice Transfer Logged", "={{ { ok: true, lead_id: $('Build Voice Transfer Handoff').first().json.lead_id, escalation_created: true, ai_paused: true, transfer_context: $('Build Voice Transfer Handoff').first().json.alert_payload } }}", 200, [2580, -120]),
  ];
  return workflow("Voice Tool: Log Transfer And Escalate", nodes, [
    ["Webhook - Bolna Transfer Tool", "Set Config"],
    ["Set Config", "Normalize Voice Transfer Tool Request"],
    ["Normalize Voice Transfer Tool Request", "Authorized Voice Transfer Tool?"],
    ["Authorized Voice Transfer Tool?", "Load Transfer Lead", 0],
    ["Authorized Voice Transfer Tool?", "Respond Unauthorized Transfer Tool", 1],
    ["Load Transfer Lead", "Load Transfer Memory"],
    ["Load Transfer Memory", "Build Voice Transfer Handoff"],
    ["Build Voice Transfer Handoff", "Prepare Voice Transfer Escalation Row"],
    ["Prepare Voice Transfer Escalation Row", "Create Voice Transfer Escalation"],
    ["Build Voice Transfer Handoff", "Prepare Voice Transfer Lead Patch"],
    ["Prepare Voice Transfer Lead Patch", "Pause Lead For Voice Transfer"],
    ["Build Voice Transfer Handoff", "Prepare Voice Transfer Event Row"],
    ["Prepare Voice Transfer Event Row", "Create Voice Transfer Event"],
    ["Pause Lead For Voice Transfer", "Notify Human Before Voice Transfer"],
    ["Notify Human Before Voice Transfer", "Respond Voice Transfer Logged"],
  ], "Bolna Transfer Call pre-webhook endpoint that logs handoff context, creates escalation, pauses AI, and alerts humans before Bolna transfers the live call.");
}

function makeEscalationWorkflow() {
  const cfg = { ...baseConfig, HUMAN_ALERT_WEBHOOK_URL: "replace_me" };
  const build = `
const req = $("Normalize Escalation Request").first().json;
const lead = $("Load Lead").first().json || {};
const memory = $("Load Memory").first().json || {};
return [{ json: {
  tenant_id: req.tenant_id,
  lead_id: req.lead_id,
  pause_ai: req.pause_ai !== false,
  alert_payload: { lead, memory, reason: req.reason, priority: req.priority || "high", context: req.context || {} },
  escalation_row: {
    tenant_id: req.tenant_id,
    lead_id: req.lead_id,
    reason: req.reason || "AI escalation",
    priority: req.priority || "high",
    status: "open",
    assigned_user_id: req.assigned_user_id || null,
    payload: { lead, memory, context: req.context || {} },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}}];
`;
  const nodes = [
    webhook("Webhook - Internal Human Escalation", "internal/human-escalation", "responseNode", [0, 0]),
    setConfig(cfg, [240, 0]),
    executeWorkflowTrigger("When Called By Agent Tool", [
      { name: "tenant_id", type: "string" },
      { name: "lead_id", type: "string" },
      { name: "reason", type: "string" },
      { name: "priority", type: "string" },
      { name: "context", type: "object" },
      { name: "pause_ai", type: "boolean" },
      { name: "assigned_user_id", type: "string" },
    ], [0, 180]),
    code("Normalize Escalation Request", `const input = $input.first().json; const body = input.body || input; return [{ json: body }];`, [500, 0]),
    sbGetAll("Load Lead", "leads", "={{ 'id=eq.' + $('Normalize Escalation Request').first().json.lead_id }}", [760, -120], 1),
    sbGetAll("Load Memory", "lead_memory", "={{ 'lead_id=eq.' + $('Normalize Escalation Request').first().json.lead_id }}", [760, 100], 1),
    code("Build Escalation", build, [1020, 0]),
    code("Prepare Escalation Row", compactRowFrom("$('Build Escalation').first().json.escalation_row"), [1280, -140]),
    sbCreate("Create Escalation", "escalations", [1540, -140], { continueOnFail: true }),
    code("Prepare Lead Pause Patch", `const x = $('Build Escalation').first().json; return [{ json: Object.assign({ ai_paused: x.pause_ai, updated_at: new Date().toISOString() }, x.pause_ai ? { status: "Human Takeover" } : {}) }];`, [1280, 60]),
    sbUpdate("Pause Lead AI", "leads", "={{ 'id=eq.' + $('Build Escalation').first().json.lead_id }}", [1540, 60], { continueOnFail: true }),
    http("Notify Human Team", "POST", "={{ $('Set Config').first().json.HUMAN_ALERT_WEBHOOK_URL }}", "={{ $('Build Escalation').first().json.alert_payload }}", [1800, -40], [{ name: "Content-Type", value: "application/json" }]),
    respond("Respond Escalation", "={{ { ok: true, escalation_created: true } }}", 200, [2060, 0]),
  ];
  return workflow("Human: Escalation Router", nodes, [
    ["Webhook - Internal Human Escalation", "Set Config"],
    ["When Called By Agent Tool", "Set Config"],
    ["Set Config", "Normalize Escalation Request"],
    ["Normalize Escalation Request", "Load Lead"],
    ["Normalize Escalation Request", "Load Memory"],
    ["Load Memory", "Build Escalation"],
    ["Build Escalation", "Prepare Escalation Row"],
    ["Prepare Escalation Row", "Create Escalation"],
    ["Build Escalation", "Prepare Lead Pause Patch"],
    ["Prepare Lead Pause Patch", "Pause Lead AI"],
    ["Pause Lead AI", "Notify Human Team"],
    ["Notify Human Team", "Respond Escalation"],
  ], "Creates an escalation, pauses AI if needed, and alerts the human team.");
}

function makeErrorWorkflow() {
  const cfg = { ...baseConfig, ERROR_ALERT_WEBHOOK_URL: "replace_me_optional" };
  const normalize = `
const e = $input.first().json;
return [{ json: {
  tenant_id: "system",
  event_type: "workflow.error",
  provider: "n8n",
  provider_event_id: e.execution?.id || \`error:\${Date.now()}\`,
  payload: e,
  occurred_at: new Date().toISOString(),
  processed_at: new Date().toISOString(),
  status: "error"
}}];
`;
  const nodes = [
    errorTrigger("Error Trigger", [0, 0]),
    setConfig(cfg, [240, 0]),
    code("Normalize Error", normalize, [500, 0]),
    code("Prepare Error Event Row", compactRowFrom("$('Normalize Error').first().json"), [760, -80]),
    sbCreate("Create Error Event", "events", [1020, -80], { continueOnFail: true }),
    http("Notify Error Webhook", "POST", "={{ $('Set Config').first().json.ERROR_ALERT_WEBHOOK_URL }}", "={{ $('Normalize Error').first().json }}", [1020, 120], [{ name: "Content-Type", value: "application/json" }], { node: { continueOnFail: true } }),
  ];
  return workflow("Error: Capture Workflow Failure", nodes, [
    ["Error Trigger", "Set Config"],
    ["Set Config", "Normalize Error"],
    ["Normalize Error", "Prepare Error Event Row"],
    ["Prepare Error Event Row", "Create Error Event"],
    ["Normalize Error", "Notify Error Webhook"],
  ], "Catch-all error workflow. Assign it manually as Error Workflow where needed.");
}

const workflows = [
  ["01_inbound_ycloud_whatsapp.json", makeInboundWorkflow()],
  ["02_web_form_intake.json", makeWebFormWorkflow()],
  ["03_internal_whatsapp_send_ycloud.json", makeWhatsappSendWorkflow()],
  ["04_internal_ai_decision_openai.json", makeAiDecisionWorkflow()],
  ["05_internal_memory_update.json", makeMemoryWorkflow()],
  ["06_internal_catalog_match.json", makeCatalogWorkflow()],
  ["07_internal_booking_create.json", makeBookingWorkflow()],
  ["08_no_reply_followup_scheduler.json", makeFollowupWorkflow()],
  ["09_internal_bolna_call_trigger.json", makeCallTriggerWorkflow()],
  ["10_bolna_call_result_webhook.json", makeBolnaResultWorkflow()],
  ["11_internal_human_escalation.json", makeEscalationWorkflow()],
  ["12_error_capture_workflow.json", makeErrorWorkflow()],
  ["13_internal_media_lookup.json", makeMediaLookupWorkflow()],
  ["14_bolna_tool_catalog_search.json", makeBolnaCatalogToolWorkflow()],
  ["15_bolna_tool_book_site_visit.json", makeBolnaBookingToolWorkflow()],
  ["16_bolna_tool_handoff_transfer.json", makeBolnaTransferToolWorkflow()],
];

fs.mkdirSync(OUT, { recursive: true });
for (const [file, wf] of workflows) {
  fs.writeFileSync(path.join(OUT, file), JSON.stringify(wf, null, 2) + "\n");
}

const readme = `# n8n Importable Workflow Pack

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
`;
fs.writeFileSync(path.join(OUT, "README.md"), readme);

console.log(`Generated ${workflows.length} native Supabase workflows in ${OUT}`);
