const baseUrl = process.env.N8N_BASE_URL || "https://n8n.leveromate.me";
const apiKey = process.env.N8N_API_KEY;

const supabaseCredential = {
  id: process.env.N8N_SUPABASE_CREDENTIAL_ID,
  name: process.env.N8N_SUPABASE_CREDENTIAL_NAME,
};

const nvidiaNimCredential = {
  id: process.env.N8N_NVIDIA_NIM_CREDENTIAL_ID,
  name: process.env.N8N_NVIDIA_NIM_CREDENTIAL_NAME,
};

const nvidiaNimModel = process.env.N8N_NVIDIA_NIM_MODEL || "nvidia/nemotron-3-super-120b-a12b";
const nvidiaNimNodeType = process.env.N8N_NVIDIA_NIM_NODE_TYPE || "n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim";

const workflows = [
  "sBZsEExF8ev65yug",
  "zNkq5nTRNJc08fxZ",
  "rrwa1X8ptvU5mxAe",
  "JbSP0m9UD5roHchR",
];

if (!apiKey) {
  console.error("N8N_API_KEY is required.");
  process.exit(1);
}

for (const [name, value] of Object.entries({
  N8N_SUPABASE_CREDENTIAL_ID: supabaseCredential.id,
  N8N_SUPABASE_CREDENTIAL_NAME: supabaseCredential.name,
  N8N_NVIDIA_NIM_CREDENTIAL_ID: nvidiaNimCredential.id,
  N8N_NVIDIA_NIM_CREDENTIAL_NAME: nvidiaNimCredential.name,
})) {
  if (!value) {
    console.error(`${name} is required.`);
    process.exit(1);
  }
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

function toUpdatePayload(workflow) {
  const settings = workflow.settings || {};
  return {
    name: workflow.name,
    nodes: workflow.nodes || [],
    connections: workflow.connections || {},
    settings: {
      executionOrder: settings.executionOrder || "v1",
      timezone: settings.timezone || "Asia/Kolkata",
      saveExecutionProgress: settings.saveExecutionProgress ?? true,
      saveManualExecutions: settings.saveManualExecutions ?? true,
      callerPolicy: settings.callerPolicy || "workflowsFromSameOwner",
    },
    pinData: workflow.pinData || {},
  };
}

function patchWorkflow(workflow) {
  for (const node of workflow.nodes || []) {
    if (node.type === "n8n-nodes-base.supabase") {
      node.credentials = {
        supabaseApi: supabaseCredential,
      };
    }

    if (
      node.name === "Main Chat Model" ||
      node.name === "Fixer Chat Model" ||
      node.name === "NVIDIA NIM Chat Model" ||
      node.name === "NVIDIA NIM Fixer Model" ||
      /^@n8n\/n8n-nodes-langchain\.lmChat/.test(node.type) ||
      node.type === "n8n-nodes-nvidia-nim-chat.lmChatNvidiaNim"
    ) {
      node.type = nvidiaNimNodeType;
      node.typeVersion = 1;
      node.credentials = {
        nvidiaNimChatApi: nvidiaNimCredential,
      };
      node.parameters.model = nvidiaNimModel;
    }
  }
}

async function main() {
  for (const workflowId of workflows) {
    const workflow = await request("GET", `/workflows/${workflowId}`);
    patchWorkflow(workflow);
    const updated = await request("PUT", `/workflows/${workflowId}`, toUpdatePayload(workflow));
    console.log(`PATCHED ${updated.id || workflowId} ${workflow.name}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
