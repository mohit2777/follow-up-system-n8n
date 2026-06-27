const fs = require("fs");
const path = require("path");

const baseUrl = process.env.N8N_BASE_URL || "https://n8n.leveromate.me";
const apiKey = process.env.N8N_API_KEY;
const dir = path.join(__dirname, "..", "n8n_workflows", "importable");

if (!apiKey) {
  console.error("N8N_API_KEY is required.");
  process.exit(1);
}

async function request(method, endpoint, body) {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/api/v1${endpoint}`, {
    method,
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "X-N8N-API-KEY": apiKey,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }

  if (!response.ok) {
    const detail = typeof json === "object" ? JSON.stringify(json) : String(json);
    throw new Error(`${method} ${endpoint} failed with ${response.status}: ${detail}`);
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

async function deactivateWorkflow(workflow) {
  if (!workflow.active) return;
  await request("POST", `/workflows/${workflow.id}/deactivate`);
}

function toCreatePayload(workflow) {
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
  delete copy.meta;
  delete copy.tags;
  return copy;
}

async function main() {
  const requestedFiles = process.argv.slice(2);
  const files = requestedFiles.length
    ? requestedFiles
    : fs.readdirSync(dir).filter((file) => file.endsWith(".json")).sort();
  const existing = await listWorkflows();
  const byName = new Map(existing.map((workflow) => [workflow.name, workflow]));
  const results = [];

  for (const file of files) {
    const workflow = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const payload = toCreatePayload(workflow);
    const found = byName.get(workflow.name);

    if (found) {
      await deactivateWorkflow(found);
      const updated = await request("PUT", `/workflows/${found.id}`, payload);
      results.push({ action: "updated", file, id: updated.id || found.id, name: workflow.name });
    } else {
      const created = await request("POST", "/workflows", payload);
      results.push({ action: "created", file, id: created.id, name: workflow.name });
    }
  }

  for (const result of results) {
    console.log(`${result.action.toUpperCase()} ${result.id} ${result.file} :: ${result.name}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
