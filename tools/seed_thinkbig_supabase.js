const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SITE_URL = "https://thinkbigpropmgmt.in";
const TENANT_TEXT_ID = "thinkbig";
const TENANT_UUID = uuidFor("tenant:thinkbig");
const SCRAPED_AT = new Date().toISOString();

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  process.exit(1);
}

function uuidFor(input) {
  const hash = crypto.createHash("sha1").update(input).digest("hex").slice(0, 32);
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0") + hash.slice(18, 20),
    hash.slice(20, 32),
  ].join("-");
}

function absoluteUrl(value) {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("//")) return `https:${value}`;
  if (value.startsWith("/")) return `${SITE_URL}${value}`;
  return `${SITE_URL}/${value}`;
}

async function request(method, endpoint, body, extraHeaders = {}) {
  const response = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}${endpoint}`, {
    method,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "content-type": "application/json",
      ...extraHeaders,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!response.ok) {
    throw new Error(`${method} ${endpoint} failed ${response.status}: ${text}`);
  }
  return json;
}

async function upsert(table, rows, onConflict = "id") {
  if (!rows.length) return [];
  const keys = Array.from(rows.reduce((set, row) => {
    Object.keys(row).forEach((key) => set.add(key));
    return set;
  }, new Set()));
  const normalizedRows = rows.map((row) => Object.fromEntries(keys.map((key) => [key, row[key] ?? null])));
  return request(
    "POST",
    `/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`,
    normalizedRows,
    { prefer: "resolution=merge-duplicates,return=representation" },
  );
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Fetch ${url} failed: ${response.status}`);
  return response.text();
}

async function fetchBundleText() {
  try {
    const homepage = await fetchText(SITE_URL);
    const bundleMatch = homepage.match(/src="([^"]*\/assets\/index-[^"]+\.js)"/);
    if (!bundleMatch) throw new Error("Could not find site bundle URL.");
    return fetchText(absoluteUrl(bundleMatch[1]));
  } catch (error) {
    const cached = path.join(__dirname, "..", ".tmp", "thinkbig_scrape", "index.js");
    if (fs.existsSync(cached)) {
      console.warn(`Live site fetch failed, using cached bundle: ${error.message}`);
      return fs.readFileSync(cached, "utf8");
    }
    throw error;
  }
}

function extractProjects(bundleText) {
  const acasaIndex = bundleText.indexOf('{id:"acasa"');
  if (acasaIndex === -1) throw new Error("Could not find project data marker in JS bundle.");
  const start = bundleText.lastIndexOf("[{id:", acasaIndex);
  if (start === -1) throw new Error("Could not find project array start.");

  let depth = 0;
  let inString = null;
  let escaped = false;
  let end = -1;

  for (let i = start; i < bundleText.length; i += 1) {
    const char = bundleText[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === inString) inString = null;
    } else if (char === '"' || char === "'" || char === "`") {
      inString = char;
    } else if (char === "[") {
      depth += 1;
    } else if (char === "]") {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }

  if (end === -1) throw new Error("Could not find project array end.");
  const arrayText = bundleText.slice(start, end);
  const projects = vm.runInNewContext(arrayText, {});
  return projects.filter((project) => project && project.id && project.name);
}

function toCatalogRow(project, index) {
  return {
    id: uuidFor(`catalog:${TENANT_TEXT_ID}:${project.id}`),
    tenant_id: TENANT_TEXT_ID,
    industry: "real_estate",
    item_type: "property_project",
    name: project.name,
    description: project.description || project.aboutProject || "",
    location: project.location || "",
    price_text: project.price || "",
    attributes: {
      source: "thinkbigpropmgmt.in",
      source_project_id: project.id,
      slug: project.slug,
      page_url: `${SITE_URL}/${project.slug}`,
      developer: project.developer || "",
      developer_logo_url: absoluteUrl(project.developerLogo || ""),
      area: project.area || "",
      beds: project.beds || "",
      sqft: project.sqft || "",
      price_numeric_cr: project.priceNumeric ?? null,
      about_project: project.aboutProject || "",
      about_builder: project.aboutBuilder || "",
      key_features: project.keyFeatures || {},
      facilities: project.facilities || [],
      possession: project.possession || "",
      construction_status: project.status || "",
      project_type: project.type || "",
      map_embed: project.mapEmbed || "",
      scraped_at: SCRAPED_AT,
    },
    active: true,
    priority: 1000 - index,
    updated_at: SCRAPED_AT,
  };
}

function pushMedia(rows, project, catalogId, assetType, titlePrefix, urls) {
  const seen = new Set(rows.map((row) => `${row.catalog_item_id}:${row.url}`));
  for (const rawUrl of urls.filter(Boolean)) {
    const url = absoluteUrl(rawUrl);
    const key = `${catalogId}:${url}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const name = rawUrl.split("/").pop() || assetType;
    rows.push({
      id: uuidFor(`media:${TENANT_TEXT_ID}:${project.id}:${assetType}:${url}`),
      tenant_id: TENANT_TEXT_ID,
      catalog_item_id: catalogId,
      asset_type: assetType,
      title: `${project.name} - ${titlePrefix} - ${name}`,
      url,
      language: "en",
      approval_status: "approved",
      channel_allowed: ["whatsapp", "voice", "dashboard"],
      updated_at: SCRAPED_AT,
    });
  }
}

function toMediaRows(project, catalogId) {
  const rows = [];
  pushMedia(rows, project, catalogId, "developer_logo", "Developer Logo", [project.developerLogo]);
  pushMedia(rows, project, catalogId, "hero_image", "Hero Image", [project.image]);
  pushMedia(rows, project, catalogId, "photo", "Gallery", project.images || []);
  const floorPlans = project.floorPlanImages || [project.floorPlanImage].filter(Boolean);
  pushMedia(rows, project, catalogId, "floor_plan", "Floor Plan", floorPlans.filter((url) => !String(url).includes("unit_plan")));
  pushMedia(rows, project, catalogId, "unit_plan", "Unit Plan", floorPlans.filter((url) => String(url).includes("unit_plan")));
  pushMedia(rows, project, catalogId, "amenity_image", "Amenity", project.facilityImages || []);
  pushMedia(rows, project, catalogId, "location_map", "Map", [project.mapEmbed]);
  return rows;
}

function leadRows() {
  const now = SCRAPED_AT;
  const visitAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  return {
    leads: [
      {
        id: uuidFor("lead:thinkbig:priya"),
        tenant_id: TENANT_TEXT_ID,
        name: "Priya Sharma",
        phone: "+919999000101",
        email: "priya.demo@example.com",
        source: "web_form",
        campaign: "thinkbig_demo",
        status: "Needs Follow Up",
        score: 82,
        next_best_action: "Offer Prestige Clairemont and The Cascades options, then push for a weekend site visit.",
        follow_up_due_at: now,
        last_activity_at: now,
        whatsapp_window_status: "closed",
      },
      {
        id: uuidFor("lead:thinkbig:arjun"),
        tenant_id: TENANT_TEXT_ID,
        name: "Arjun Mehta",
        phone: "+919999000102",
        email: "arjun.demo@example.com",
        source: "whatsapp",
        campaign: "thinkbig_demo",
        status: "Engaged",
        score: 74,
        next_best_action: "Send floor plan for One by Navanaami and ask for preferred visit slot.",
        last_activity_at: now,
        last_inbound_message_at: now,
        whatsapp_window_expires_at: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
        whatsapp_window_status: "open",
      },
      {
        id: uuidFor("lead:thinkbig:nri"),
        tenant_id: TENANT_TEXT_ID,
        name: "Rohan Iyer",
        phone: "+919999000103",
        email: "rohan.demo@example.com",
        source: "nri_showcase",
        campaign: "trilight_nri",
        status: "Booked",
        score: 91,
        next_best_action: "Consultant should confirm Trilight Rise The 9 visit and share private showcase details.",
        last_activity_at: now,
        whatsapp_window_status: "closed",
      },
    ],
    visitAt,
  };
}

function buildSeed(projects) {
  const catalog = projects.map(toCatalogRow);
  const media = catalog.flatMap((row, index) => toMediaRows(projects[index], row.id));
  const { leads, visitAt } = leadRows();
  const priya = leads[0];
  const arjun = leads[1];
  const rohan = leads[2];
  const trilight = catalog.find((item) => item.attributes.source_project_id === "the-trilight");

  return {
    tenants: [{
      id: TENANT_UUID,
      name: "ThinkBig Property Management",
      industry: "real_estate",
      timezone: "Asia/Kolkata",
      default_language: "en",
      business_hours: {
        timezone: "Asia/Kolkata",
        weekdays: ["10:00", "19:30"],
        saturday: ["10:00", "18:30"],
        sunday: ["11:00", "17:00"],
      },
      active: true,
      updated_at: SCRAPED_AT,
    }],
    users: [
      {
        id: uuidFor("user:thinkbig:sales"),
        tenant_id: TENANT_UUID,
        name: "ThinkBig Sales Team",
        email: "sales@thinkbigpropmgmt.in",
        phone: "+918880198880",
        role: "consultant",
        active: true,
        updated_at: SCRAPED_AT,
      },
    ],
    teams: [
      {
        id: uuidFor("team:thinkbig:sales"),
        tenant_id: TENANT_UUID,
        name: "ThinkBig Real Estate Advisory",
        industry: "real_estate",
        settings: {
          website: SITE_URL,
          whatsapp_widget_phone: "+919866365050",
          sales_phone: "+918880198880",
          email: "sales@thinkbigpropmgmt.in",
          office_address: "3rd floor, Raichandani Kokapet One, Unit 302, Narsingi, Gandipet, Hyderabad, Telangana 500075",
        },
        updated_at: SCRAPED_AT,
      },
    ],
    provider_connections: [
      {
        id: uuidFor("provider:thinkbig:website"),
        tenant_id: TENANT_TEXT_ID,
        provider: "thinkbig_website",
        connection_type: "source_site",
        settings: {
          website: SITE_URL,
          canonical_url: SITE_URL,
          whatsapp_widget_phone: "+919866365050",
          sales_phone: "+918880198880",
          email: "sales@thinkbigpropmgmt.in",
          address: "3rd floor, Raichandani Kokapet One, Unit 302, Narsingi, Gandipet, Hyderabad, Telangana 500075",
          scraped_at: SCRAPED_AT,
        },
        active: true,
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("provider:thinkbig:ycloud"),
        tenant_id: TENANT_TEXT_ID,
        provider: "ycloud",
        connection_type: "whatsapp",
        settings: {
          whatsapp_business_phone: "+919866365050",
          template_namespace: "thinkbig_demo",
          note: "Fill real YCloud credentials in n8n Set Config, not in Supabase.",
        },
        active: true,
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("provider:thinkbig:bolna"),
        tenant_id: TENANT_TEXT_ID,
        provider: "bolna",
        connection_type: "voice_ai",
        settings: {
          default_timezone: "Asia/Kolkata",
          note: "Fill real Bolna API key and agent ID in n8n Set Config.",
        },
        active: true,
        updated_at: SCRAPED_AT,
      },
    ],
    templates: [
      {
        id: uuidFor("template:thinkbig:lead_reply_invite:en"),
        tenant_id: TENANT_TEXT_ID,
        provider: "ycloud",
        name: "lead_reply_invite",
        language: "en",
        category: "marketing",
        status: "approved",
        body: "Hi {{1}}, thanks for your enquiry with ThinkBig Property Management. Reply here and our advisor will help you shortlist Hyderabad properties and plan a site visit.",
        variables: ["customer_name"],
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("template:thinkbig:booking_confirmation:en"),
        tenant_id: TENANT_TEXT_ID,
        provider: "ycloud",
        name: "booking_confirmation",
        language: "en",
        category: "utility",
        status: "approved",
        body: "Hi {{1}}, your site visit for {{2}} is noted for {{3}}. Our ThinkBig advisor will confirm final details shortly.",
        variables: ["customer_name", "project_name", "visit_time"],
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("template:thinkbig:no_reply_followup:en"),
        tenant_id: TENANT_TEXT_ID,
        provider: "ycloud",
        name: "no_reply_followup",
        language: "en",
        category: "marketing",
        status: "approved",
        body: "Hi {{1}}, should I help you shortlist 2-3 suitable Hyderabad projects or book a quick site visit?",
        variables: ["customer_name"],
        updated_at: SCRAPED_AT,
      },
    ],
    ai_agents: [
      {
        id: uuidFor("agent:thinkbig:whatsapp"),
        tenant_id: TENANT_TEXT_ID,
        name: "ThinkBig WhatsApp Real Estate Advisor",
        channel: "whatsapp",
        industry: "real_estate",
        personality: {
          name: "Priya",
          tone: "calm, proactive, consultant-like",
          goal: "Move qualified buyers toward a site visit.",
        },
        active: true,
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("agent:thinkbig:voice"),
        tenant_id: TENANT_TEXT_ID,
        name: "ThinkBig Bolna Voice Advisor",
        channel: "voice",
        industry: "real_estate",
        personality: {
          name: "Priya",
          tone: "short, warm, decisive",
          goal: "Recover stalled leads and book site visits.",
        },
        active: true,
        updated_at: SCRAPED_AT,
      },
    ],
    prompt_versions: [
      {
        id: uuidFor("prompt:thinkbig:voice:v1"),
        tenant_id: TENANT_TEXT_ID,
        ai_agent_id: uuidFor("agent:thinkbig:voice"),
        version: "v1",
        system_prompt: "Use the production Bolna real estate prompt from n8n_workflows/bolna_voice_agent_prompts.md. Search catalog before recommending projects. Book only after confirmed slot. Transfer high-stakes calls.",
        guidance: {
          source_doc: "n8n_workflows/bolna_voice_agent_prompts.md",
          production_setup_doc: "n8n_workflows/bolna_production_setup_complete.md",
        },
        active: true,
      },
    ],
    catalog,
    media,
    leads,
    lead_identities: leads.map((lead) => ({
      id: uuidFor(`identity:${lead.id}`),
      tenant_id: TENANT_TEXT_ID,
      lead_id: lead.id,
      channel: lead.source === "whatsapp" ? "whatsapp" : "phone",
      provider: lead.source === "whatsapp" ? "ycloud" : "demo",
      external_id: lead.phone,
      phone: lead.phone,
      email: lead.email,
    })),
    conversations: [
      {
        id: uuidFor("conversation:thinkbig:arjun"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: arjun.id,
        channel: "whatsapp",
        provider: "ycloud",
        status: "open",
        last_message_at: SCRAPED_AT,
        updated_at: SCRAPED_AT,
      },
    ],
    messages: [
      {
        id: uuidFor("message:thinkbig:arjun:inbound"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: arjun.id,
        conversation_id: uuidFor("conversation:thinkbig:arjun"),
        channel: "whatsapp",
        provider: "ycloud",
        direction: "inbound",
        message_type: "text",
        body: "Looking for 3 BHK near Kokapet, please share floor plan and price.",
        provider_message_id: "demo-arjun-inbound-1",
        status: "received",
        received_at: SCRAPED_AT,
        raw_payload: { demo: true },
      },
      {
        id: uuidFor("message:thinkbig:arjun:outbound"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: arjun.id,
        conversation_id: uuidFor("conversation:thinkbig:arjun"),
        channel: "whatsapp",
        provider: "ycloud",
        direction: "outbound",
        message_type: "text",
        body: "Sure, I can help. Are you looking mainly around Kokapet/Neopolis and is your budget around 2-3 Cr?",
        provider_message_id: "demo-arjun-outbound-1",
        status: "sent",
        sent_at: SCRAPED_AT,
        raw_payload: { demo: true },
      },
    ],
    lead_memory: [
      {
        id: uuidFor("memory:thinkbig:priya"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: priya.id,
        industry: "real_estate",
        structured_json: {
          location: "Kokapet / Neopolis",
          budget: "2.5 Cr to 4 Cr",
          bhk: "3 BHK",
          purpose: "self-use",
          timeline: "2-3 months",
          project_interest: ["Prestige Clairemont", "The Cascades Neopolis"],
        },
        summary: "Priya wants a 3 BHK around Kokapet or Neopolis for self-use, budget 2.5-4 Cr, buying in 2-3 months. She asked for suitable options but has not booked a site visit.",
        objections: "Needs price clarity before visiting.",
        last_recommendation: "Prestige Clairemont and The Cascades Neopolis",
        next_best_action: "Offer Saturday/Sunday site visit slots.",
        confidence: 0.86,
        updated_by: "seed",
      },
      {
        id: uuidFor("memory:thinkbig:arjun"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: arjun.id,
        industry: "real_estate",
        structured_json: {
          location: "Kokapet",
          budget: "around 2-3 Cr",
          bhk: "3 BHK",
          requested_media: "floor plan",
        },
        summary: "Arjun asked on WhatsApp for a 3 BHK near Kokapet and requested floor plan and price details. WhatsApp window is open.",
        objections: "",
        last_recommendation: "One by Navanaami",
        next_best_action: "Send approved floor plan and ask whether Saturday afternoon works for site visit.",
        confidence: 0.8,
        updated_by: "seed",
      },
      {
        id: uuidFor("memory:thinkbig:rohan"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: rohan.id,
        industry: "real_estate",
        structured_json: {
          location: "Neopolis",
          budget: "4-7 Cr",
          bhk: "4 BHK",
          purpose: "NRI investment and family use",
          project_interest: ["Trilight Rise The 9"],
          site_visit_status: "booked",
        },
        summary: "Rohan is an NRI buyer interested in Trilight Rise The 9, budget 4-7 Cr, looking for a premium Neopolis project. Site visit/showcase is booked.",
        objections: "Wants private showcase details and construction confidence.",
        last_recommendation: "Trilight Rise The 9",
        next_best_action: "Human consultant should confirm private showcase and share brochure.",
        confidence: 0.91,
        updated_by: "seed",
      },
    ],
    follow_up_tasks: [
      {
        id: uuidFor("followup:thinkbig:priya"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: priya.id,
        task_type: "no_reply_ai_call",
        status: "open",
        due_at: SCRAPED_AT,
        payload: { reason: "web form lead did not reply on WhatsApp", recommended_call: true },
        updated_at: SCRAPED_AT,
      },
      {
        id: uuidFor("followup:thinkbig:arjun"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: arjun.id,
        task_type: "whatsapp_followup",
        status: "open",
        due_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        payload: { reason: "send floor plan and ask site visit slot" },
        updated_at: SCRAPED_AT,
      },
    ],
    bookings: [
      {
        id: uuidFor("booking:thinkbig:rohan"),
        tenant_id: TENANT_TEXT_ID,
        lead_id: rohan.id,
        booking_type: "site_visit",
        catalog_item_id: trilight?.id || null,
        branch_or_location: "Trilight Rise The 9, Neopolis, Kokapet",
        starts_at: visitAt,
        ends_at: new Date(new Date(visitAt).getTime() + 60 * 60 * 1000).toISOString(),
        status: "booked",
        confirmation_sent: false,
        reminder_sent: false,
        notes: "Demo booking for ThinkBig NRI showcase flow.",
        updated_at: SCRAPED_AT,
      },
    ],
    events: [
      {
        id: uuidFor("event:thinkbig:seed"),
        tenant_id: TENANT_TEXT_ID,
        event_type: "seed.database.created",
        provider: "system",
        provider_event_id: `thinkbig-seed-${SCRAPED_AT}`,
        payload: {
          source: SITE_URL,
          project_count: catalog.length,
          media_count: media.length,
          lead_count: leads.length,
          scraped_at: SCRAPED_AT,
        },
        occurred_at: SCRAPED_AT,
        processed_at: SCRAPED_AT,
        status: "processed",
      },
    ],
  };
}

async function main() {
  const bundleText = await fetchBundleText();
  const projects = extractProjects(bundleText);
  const seed = buildSeed(projects);

  await upsert("tenants", seed.tenants);
  await upsert("users", seed.users);
  await upsert("teams", seed.teams);
  await upsert("provider_connections", seed.provider_connections);
  await upsert("templates", seed.templates, "tenant_id,provider,name,language");
  await upsert("ai_agents", seed.ai_agents);
  await upsert("prompt_versions", seed.prompt_versions);
  await upsert("catalog_items", seed.catalog);
  await upsert("media_assets", seed.media);
  await upsert("leads", seed.leads, "tenant_id,phone");
  await upsert("lead_identities", seed.lead_identities);
  await upsert("conversations", seed.conversations);
  await upsert("messages", seed.messages);
  await upsert("lead_memory", seed.lead_memory, "tenant_id,lead_id");
  await upsert("follow_up_tasks", seed.follow_up_tasks);
  await upsert("bookings", seed.bookings);
  await upsert("events", seed.events);

  const counts = {
    tenant_id: TENANT_TEXT_ID,
    projects: seed.catalog.length,
    media_assets: seed.media.length,
    leads: seed.leads.length,
    templates: seed.templates.length,
    provider_connections: seed.provider_connections.length,
    bookings: seed.bookings.length,
  };
  console.log(JSON.stringify(counts, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
