const fs = require("fs");
const path = require("path");

const baseUrl = process.env.N8N_BASE_URL || "https://n8n.leveromate.me";
const apiKey = process.env.N8N_API_KEY;

if (!apiKey) {
  console.error("N8N_API_KEY is required.");
  process.exit(1);
}

async function request(method, endpoint, body) {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/api/v1${endpoint}`, {
    method,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "X-N8N-API-KEY": apiKey,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(`${method} ${endpoint} failed with ${response.status}: ${text}`);
  }
  return json;
}

async function listWorkflows() {
  const workflows = [];
  let cursor = "";
  do {
    const suffix = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "?limit=100";
    const page = await request("GET", `/workflows${suffix}`);
    workflows.push(...(page.data || []));
    cursor = page.nextCursor || "";
  } while (cursor);
  return workflows;
}

function toUpdatePayload(workflow) {
  const copy = JSON.parse(JSON.stringify(workflow));
  delete copy.id;
  delete copy.createdAt;
  delete copy.updatedAt;
  delete copy.versionId;
  delete copy.activeVersionId;
  delete copy.triggerCount;
  delete copy.shared;
  delete copy.activeVersion;
  delete copy.active;
  delete copy.isArchived;
  delete copy.meta;
  delete copy.tags;
  return copy;
}

function setAssignment(setConfigNode, name, value) {
  const assignment = setConfigNode.parameters.assignments.assignments.find((item) => item.name === name);
  if (!assignment) {
    throw new Error(`Set Config is missing assignment ${name}`);
  }
  assignment.value = value;
}

async function main() {
  const workflows = await listWorkflows();
  const byName = new Map(workflows.map((workflow) => [workflow.name, workflow]));
  const hostedAdvisor = byName.get("AI: Lead Conversation Decision");
  if (!hostedAdvisor) throw new Error("Could not find AI: Lead Conversation Decision");
  const advisor = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "n8n_workflows", "importable", "04_internal_ai_decision_openai.json"), "utf8"));

  const idByConfigKey = {
    SEND_WHATSAPP_WORKFLOW_ID: "Send: WhatsApp via YCloud",
    MEMORY_UPDATE_WORKFLOW_ID: "Memory: Update Lead Summary",
    CATALOG_MATCH_WORKFLOW_ID: "Catalog: Match Offers",
    MEDIA_LOOKUP_WORKFLOW_ID: "Media: Find Approved Assets",
    BOOKING_CREATE_WORKFLOW_ID: "Booking: Create Appointment or Site Visit",
    HUMAN_ESCALATION_WORKFLOW_ID: "Human: Escalation Router",
  };

  const setConfig = advisor.nodes.find((node) => node.name === "Set Config");
  if (!setConfig) throw new Error("AI advisor workflow has no Set Config node");

  for (const [key, workflowName] of Object.entries(idByConfigKey)) {
    const target = byName.get(workflowName);
    if (!target) throw new Error(`Could not find target workflow ${workflowName}`);
    setAssignment(setConfig, key, target.id);
  }

  const updated = await request("PUT", `/workflows/${hostedAdvisor.id}`, toUpdatePayload(advisor));
  console.log(`LINKED ${updated.id || hostedAdvisor.id} AI: Lead Conversation Decision`);
  for (const [key, workflowName] of Object.entries(idByConfigKey)) {
    console.log(`${key}=${byName.get(workflowName).id}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
