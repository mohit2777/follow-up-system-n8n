const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "n8n_workflows", "importable");
const files = fs.readdirSync(dir).filter((file) => file.endsWith(".json")).sort();
const problems = [];
const workflows = [];

for (const file of files) {
  const fullPath = path.join(dir, file);
  const text = fs.readFileSync(fullPath, "utf8");
  let workflow;

  try {
    workflow = JSON.parse(text);
  } catch (error) {
    problems.push(`${file}: JSON parse failed: ${error.message}`);
    continue;
  }

  workflows.push({ file, workflow, text });

  if (!workflow.nodes?.[1] || workflow.nodes[1].name !== "Set Config") {
    problems.push(`${file}: second node is not Set Config`);
  }

  const nodeNames = new Set((workflow.nodes || []).map((node) => node.name));
  for (const [source, byType] of Object.entries(workflow.connections || {})) {
    if (!nodeNames.has(source)) {
      problems.push(`${file}: connection source is missing node ${source}`);
    }

    for (const [type, outputs] of Object.entries(byType || {})) {
      for (const output of outputs || []) {
        for (const connection of output || []) {
          if (!nodeNames.has(connection.node)) {
            problems.push(`${file}: connection target is missing node ${connection.node} from ${source}/${type}`);
          }
        }
      }
    }
  }

  if (text.includes("$env")) {
    problems.push(`${file}: contains $env`);
  }

  if (/eyJhbGci|N8N_API_KEY|fUIWQ00B317p6IgIqsQdW7/.test(text)) {
    problems.push(`${file}: possible credential or API key written to workflow JSON`);
  }
}

const advisor = workflows.find((entry) => entry.file === "04_internal_ai_decision_openai.json")?.workflow;
if (!advisor) {
  problems.push("04_internal_ai_decision_openai.json: missing WhatsApp advisor workflow");
} else {
  const connectionTypes = new Set();
  for (const byType of Object.values(advisor.connections || {})) {
    for (const type of Object.keys(byType || {})) {
      connectionTypes.add(type);
    }
  }

  for (const requiredType of ["ai_languageModel", "ai_memory", "ai_tool", "ai_outputParser"]) {
    if (!connectionTypes.has(requiredType)) {
      problems.push(`04_internal_ai_decision_openai.json: missing ${requiredType} connection`);
    }
  }

  for (const requiredTool of [
    "Match Project Catalog",
    "Find Approved Project Media",
    "Send WhatsApp Message or Media",
    "Book Site Visit",
    "Update Shared Lead Memory",
    "Escalate To Human",
  ]) {
    if (!advisor.nodes.some((node) => node.name === requiredTool)) {
      problems.push(`04_internal_ai_decision_openai.json: missing advisor tool ${requiredTool}`);
    }
  }
}

for (const file of [
  "14_bolna_tool_catalog_search.json",
  "15_bolna_tool_book_site_visit.json",
  "16_bolna_tool_handoff_transfer.json",
]) {
  const workflow = workflows.find((entry) => entry.file === file)?.workflow;
  if (!workflow) {
    problems.push(`${file}: missing`);
    continue;
  }

  if (!workflow.nodes.some((node) => node.type === "n8n-nodes-base.webhook" && String(node.parameters.path || "").startsWith("bolna/tools/"))) {
    problems.push(`${file}: missing Bolna tool webhook path`);
  }

  if (!workflow.nodes.some((node) => node.type === "n8n-nodes-base.supabase")) {
    problems.push(`${file}: missing native Supabase node`);
  }
}

console.log(JSON.stringify({
  workflow_count: files.length,
  files,
  problems,
}, null, 2));

process.exit(problems.length ? 1 : 0);
