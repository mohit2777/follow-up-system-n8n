"use client";

import { useMemo, useState, type ReactNode } from "react";

type PageKey =
  | "overview"
  | "leads"
  | "conversations"
  | "bookings"
  | "catalog"
  | "media"
  | "calls"
  | "handoff"
  | "followups"
  | "analytics"
  | "settings";

type LeadStatus =
  | "New"
  | "Engaged"
  | "Booked"
  | "Needs Follow Up"
  | "Nurture"
  | "Opt Out"
  | "Cold"
  | "Human Takeover";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  source: string;
  campaign: string;
  status: LeadStatus;
  score: number;
  assignedTo: string;
  lastActivity: string;
  whatsappWindow: "open" | "closed";
  windowTime: string;
  aiPaused: boolean;
  optOut: boolean;
  nextBestAction: string;
  summary: string;
  requirement: string;
  budget: string;
  timeline: string;
  objection: string;
  recommendation: string;
  confidence: number;
  lastMessage: string;
};

type Project = {
  id: string;
  name: string;
  location: string;
  price: string;
  type: string;
  status: "Active" | "Inactive";
  priority: number;
  mediaCount: number;
  description: string;
};

type Booking = {
  id: string;
  leadId: string;
  project: string;
  location: string;
  startsAt: string;
  status: "Booked" | "Confirmed" | "Tentative" | "Completed" | "No-show" | "Cancelled";
  staff: string;
  reminder: "Sent" | "Pending";
};

type Call = {
  id: string;
  leadId: string;
  status: "Queued" | "In Progress" | "Completed" | "Failed" | "Needs Review";
  provider: string;
  outcome: string;
  nextAction: string;
  createdAt: string;
};

type MediaAsset = {
  id: string;
  title: string;
  type: string;
  project: string;
  status: "Approved" | "Review" | "Archived";
  channels: string;
  expiry: string;
};

type Escalation = {
  id: string;
  leadId: string;
  reason: string;
  priority: "High" | "Medium";
  waiting: string;
  status: "Open" | "In Progress" | "Resolved";
};

type FollowUp = {
  id: string;
  leadId: string;
  type: string;
  due: string;
  status: "Open" | "Skipped" | "Done";
  attempts: number;
  reason: string;
};

type ActionLog = {
  id: number;
  action: string;
  detail: string;
  time: string;
};

const pages: { key: PageKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "leads", label: "Leads" },
  { key: "conversations", label: "Conversations" },
  { key: "bookings", label: "Bookings" },
  { key: "catalog", label: "Catalog" },
  { key: "media", label: "Media" },
  { key: "calls", label: "AI Calls" },
  { key: "handoff", label: "Human Handoff" },
  { key: "followups", label: "Follow-ups" },
  { key: "analytics", label: "Analytics" },
  { key: "settings", label: "Settings" },
];

const initialLeads: Lead[] = [
  {
    id: "lead-priya",
    name: "Priya Sharma",
    phone: "+91 99990 00101",
    email: "priya.demo@example.com",
    source: "Web Form",
    campaign: "thinkbig_demo",
    status: "Needs Follow Up",
    score: 82,
    assignedTo: "Unassigned",
    lastActivity: "12 min ago",
    whatsappWindow: "closed",
    windowTime: "Template required",
    aiPaused: false,
    optOut: false,
    nextBestAction: "Trigger AI call, then offer weekend site visit slots.",
    summary:
      "Wants a 3 BHK around Kokapet or Neopolis for self-use. Budget 2.5-4 Cr. Asked for suitable options but has not replied on WhatsApp.",
    requirement: "3 BHK near Kokapet / Neopolis",
    budget: "2.5 Cr to 4 Cr",
    timeline: "2-3 months",
    objection: "Needs price clarity before visiting.",
    recommendation: "Prestige Clairemont and The Cascades Neopolis",
    confidence: 86,
    lastMessage: "Lead submitted web form and has not replied to the template.",
  },
  {
    id: "lead-arjun",
    name: "Arjun Mehta",
    phone: "+91 99990 00102",
    email: "arjun.demo@example.com",
    source: "WhatsApp",
    campaign: "thinkbig_demo",
    status: "Engaged",
    score: 74,
    assignedTo: "ThinkBig Sales Team",
    lastActivity: "4 min ago",
    whatsappWindow: "open",
    windowTime: "22h left",
    aiPaused: false,
    optOut: false,
    nextBestAction: "Send approved floor plan and ask for Saturday afternoon visit.",
    summary:
      "Asked for 3 BHK near Kokapet with floor plan and price. WhatsApp customer service window is open.",
    requirement: "3 BHK near Kokapet",
    budget: "Around 2-3 Cr",
    timeline: "This quarter",
    objection: "Wants floor plan before visit.",
    recommendation: "One by Navanaami",
    confidence: 80,
    lastMessage: "Looking for 3 BHK near Kokapet, please share floor plan and price.",
  },
  {
    id: "lead-rohan",
    name: "Rohan Iyer",
    phone: "+91 99990 00103",
    email: "rohan.demo@example.com",
    source: "NRI Showcase",
    campaign: "trilight_nri",
    status: "Booked",
    score: 91,
    assignedTo: "ThinkBig Sales Team",
    lastActivity: "31 min ago",
    whatsappWindow: "closed",
    windowTime: "Template required",
    aiPaused: true,
    optOut: false,
    nextBestAction: "Human consultant should confirm private showcase details.",
    summary:
      "NRI buyer interested in Trilight Rise The 9. Budget 4-7 Cr. Site visit is booked and needs human confirmation.",
    requirement: "4 BHK premium Neopolis project",
    budget: "4 Cr to 7 Cr",
    timeline: "Private showcase",
    objection: "Wants construction confidence.",
    recommendation: "Trilight Rise The 9",
    confidence: 91,
    lastMessage: "Please confirm the showcase details and brochure.",
  },
  {
    id: "lead-sana",
    name: "Sana Khan",
    phone: "+91 99990 00104",
    email: "sana.demo@example.com",
    source: "Instagram Lead",
    campaign: "kokapet_launch",
    status: "Human Takeover",
    score: 88,
    assignedTo: "Unassigned",
    lastActivity: "48 min ago",
    whatsappWindow: "open",
    windowTime: "19h left",
    aiPaused: true,
    optOut: false,
    nextBestAction: "Assign consultant. Lead asked for negotiation and payment plan.",
    summary:
      "High-intent Kokapet buyer asking for payment plan and discount details. AI paused because pricing negotiation needs a human.",
    requirement: "2.5 or 3 BHK in Kokapet",
    budget: "2 Cr to 2.6 Cr",
    timeline: "This month",
    objection: "Asking for payment plan and negotiation.",
    recommendation: "Prestige Clairemont",
    confidence: 84,
    lastMessage: "Can someone call me about payment plan and final offer?",
  },
];

const projects: Project[] = [
  {
    id: "project-trilight",
    name: "Trilight Rise The 9",
    location: "Neopolis, Kokapet",
    price: "4 Cr to 7 Cr",
    type: "Luxury project",
    status: "Active",
    priority: 98,
    mediaCount: 41,
    description: "Premium NRI showcase project with large-format residences.",
  },
  {
    id: "project-navanaami",
    name: "One by Navanaami",
    location: "Kokapet",
    price: "2 Cr to 3.5 Cr",
    type: "Residential project",
    status: "Active",
    priority: 88,
    mediaCount: 28,
    description: "Kokapet project with strong floor-plan interest from inbound leads.",
  },
  {
    id: "project-clairemont",
    name: "Prestige Clairemont",
    location: "Kokapet",
    price: "2.5 Cr onwards",
    type: "Residential project",
    status: "Active",
    priority: 84,
    mediaCount: 32,
    description: "High-demand Kokapet option for 3 BHK and family buyers.",
  },
  {
    id: "project-cascades",
    name: "The Cascades Neopolis",
    location: "Neopolis",
    price: "3 Cr onwards",
    type: "Residential project",
    status: "Active",
    priority: 79,
    mediaCount: 19,
    description: "Alternative Neopolis option for buyers comparing nearby inventory.",
  },
];

const initialBookings: Booking[] = [
  {
    id: "booking-rohan",
    leadId: "lead-rohan",
    project: "Trilight Rise The 9",
    location: "Neopolis, Kokapet",
    startsAt: "Jun 29, 4:00 PM",
    status: "Booked",
    staff: "ThinkBig Sales Team",
    reminder: "Pending",
  },
  {
    id: "booking-demo",
    leadId: "lead-arjun",
    project: "One by Navanaami",
    location: "Kokapet",
    startsAt: "Jun 30, 12:00 PM",
    status: "Tentative",
    staff: "Unassigned",
    reminder: "Pending",
  },
];

const initialCalls: Call[] = [
  {
    id: "call-priya",
    leadId: "lead-priya",
    status: "Queued",
    provider: "Bolna",
    outcome: "No WhatsApp reply after web-form template.",
    nextAction: "Call with project shortlist and ask for visit slot.",
    createdAt: "Queued 8 min ago",
  },
  {
    id: "call-sana",
    leadId: "lead-sana",
    status: "Needs Review",
    provider: "Bolna",
    outcome: "Lead asked for final pricing and payment plan.",
    nextAction: "Transfer or assign human consultant.",
    createdAt: "Completed 20 min ago",
  },
];

const mediaAssets: MediaAsset[] = [
  {
    id: "media-floorplan",
    title: "One by Navanaami - 3 BHK Floor Plan",
    type: "Floor plan",
    project: "One by Navanaami",
    status: "Approved",
    channels: "WhatsApp, Voice, Dashboard",
    expiry: "No expiry",
  },
  {
    id: "media-brochure",
    title: "Trilight Rise The 9 - Private Showcase Brochure",
    type: "Brochure",
    project: "Trilight Rise The 9",
    status: "Approved",
    channels: "WhatsApp, Dashboard",
    expiry: "Jul 31, 2026",
  },
  {
    id: "media-price",
    title: "Prestige Clairemont - Indicative Price Sheet",
    type: "Price sheet",
    project: "Prestige Clairemont",
    status: "Review",
    channels: "Dashboard",
    expiry: "Jun 30, 2026",
  },
];

const initialEscalations: Escalation[] = [
  {
    id: "esc-sana",
    leadId: "lead-sana",
    reason: "Pricing negotiation and payment plan requested.",
    priority: "High",
    waiting: "48 min",
    status: "Open",
  },
];

const initialFollowUps: FollowUp[] = [
  {
    id: "task-priya",
    leadId: "lead-priya",
    type: "No-reply AI call",
    due: "Due now",
    status: "Open",
    attempts: 0,
    reason: "Web form lead did not reply to WhatsApp template.",
  },
  {
    id: "task-arjun",
    leadId: "lead-arjun",
    type: "WhatsApp follow-up",
    due: "In 2 hours",
    status: "Open",
    attempts: 1,
    reason: "Send approved floor plan and ask site-visit slot.",
  },
];

const statusTone: Record<LeadStatus, "blue" | "green" | "amber" | "red" | "slate" | "purple"> = {
  New: "blue",
  Engaged: "green",
  Booked: "purple",
  "Needs Follow Up": "amber",
  Nurture: "slate",
  "Opt Out": "red",
  Cold: "slate",
  "Human Takeover": "red",
};

export default function Home() {
  const [activePage, setActivePage] = useState<PageKey>("overview");
  const [leads, setLeads] = useState(initialLeads);
  const [bookings, setBookings] = useState(initialBookings);
  const [calls, setCalls] = useState(initialCalls);
  const [escalations, setEscalations] = useState(initialEscalations);
  const [followUps, setFollowUps] = useState(initialFollowUps);
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeads[0].id);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");
  const [messageDraft, setMessageDraft] = useState("");
  const [actionLog, setActionLog] = useState<ActionLog[]>([
    {
      id: 1,
      action: "System ready",
      detail: "Demo dashboard loaded with ThinkBig lead-system data.",
      time: "Now",
    },
  ]);

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0];

  const metrics = useMemo(() => {
    const hot = leads.filter((lead) => lead.score >= 80 && !lead.optOut).length;
    const followup = followUps.filter((task) => task.status === "Open").length;
    const booked = bookings.filter((booking) => booking.status === "Booked" || booking.status === "Confirmed").length;
    const openWindow = leads.filter((lead) => lead.whatsappWindow === "open" && !lead.optOut).length;
    return {
      newLeads: leads.filter((lead) => lead.status === "New" || lead.source !== "WhatsApp").length,
      hot,
      followup,
      booked,
      callsQueued: calls.filter((call) => call.status === "Queued").length,
      escalations: escalations.filter((item) => item.status !== "Resolved").length,
      openWindow,
      failed: 0,
    };
  }, [bookings, calls, escalations, followUps, leads]);

  const filteredLeads = statusFilter === "All" ? leads : leads.filter((lead) => lead.status === statusFilter);

  function leadName(leadId: string) {
    return leads.find((lead) => lead.id === leadId)?.name ?? "Unknown lead";
  }

  function logAction(action: string, detail: string) {
    setActionLog((current) => [
      {
        id: current.length + 1,
        action,
        detail,
        time: "Just now",
      },
      ...current.slice(0, 6),
    ]);
  }

  function updateLead(leadId: string, patch: Partial<Lead>) {
    setLeads((current) => current.map((lead) => (lead.id === leadId ? { ...lead, ...patch } : lead)));
  }

  function triggerCall(lead: Lead) {
    setCalls((current) => [
      {
        id: `call-${lead.id}-${current.length + 1}`,
        leadId: lead.id,
        status: "Queued",
        provider: "Bolna",
        outcome: "Dashboard trigger queued with shared lead memory.",
        nextAction: lead.nextBestAction,
        createdAt: "Queued just now",
      },
      ...current,
    ]);
    logAction("Trigger AI call", `Would call n8n 09_internal_bolna_call_trigger for ${lead.name}.`);
  }

  function bookVisit(lead: Lead) {
    setBookings((current) => [
      {
        id: `booking-${lead.id}-${current.length + 1}`,
        leadId: lead.id,
        project: lead.recommendation,
        location: "Confirm location",
        startsAt: "Next available slot",
        status: "Tentative",
        staff: lead.assignedTo,
        reminder: "Pending",
      },
      ...current,
    ]);
    updateLead(lead.id, { status: "Booked", nextBestAction: "Confirm booking details and send WhatsApp confirmation." });
    logAction("Book visit", `Would call n8n 07_internal_booking_create for ${lead.name}.`);
  }

  function escalateLead(lead: Lead) {
    updateLead(lead.id, { status: "Human Takeover", aiPaused: true });
    setEscalations((current) => [
      {
        id: `esc-${lead.id}-${current.length + 1}`,
        leadId: lead.id,
        reason: "Dashboard manual escalation.",
        priority: "High",
        waiting: "Just now",
        status: "Open",
      },
      ...current,
    ]);
    logAction("Escalate", `Would call n8n 11_internal_human_escalation for ${lead.name}.`);
  }

  function sendWhatsApp(lead: Lead, content?: string) {
    const message = content?.trim() || messageDraft.trim() || lead.nextBestAction;
    logAction(
      lead.whatsappWindow === "open" ? "Send WhatsApp" : "Send WhatsApp template",
      `${lead.name}: ${message}`,
    );
    setMessageDraft("");
  }

  function assignLead(lead: Lead) {
    updateLead(lead.id, { assignedTo: "ThinkBig Sales Team" });
    logAction("Assign lead", `${lead.name} assigned to ThinkBig Sales Team.`);
  }

  function pauseOrResumeAi(lead: Lead) {
    updateLead(lead.id, { aiPaused: !lead.aiPaused });
    logAction(lead.aiPaused ? "Resume AI" : "Pause AI", `${lead.name} AI state changed.`);
  }

  function markOptOut(lead: Lead) {
    updateLead(lead.id, { optOut: true, aiPaused: true, status: "Opt Out" });
    setFollowUps((current) => current.map((task) => (task.leadId === lead.id ? { ...task, status: "Skipped" } : task)));
    logAction("Mark opt-out", `${lead.name} marked opt-out and follow-ups skipped.`);
  }

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-950">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
          <div className="border-b border-slate-200 px-5 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Lead OS</p>
            <h1 className="mt-2 text-lg font-semibold text-slate-950">ThinkBig Control</h1>
            <p className="mt-1 text-sm text-slate-500">Real estate AI lead desk</p>
          </div>
          <nav className="space-y-1 px-3 py-4">
            {pages.map((page) => (
              <button
                key={page.key}
                type="button"
                onClick={() => setActivePage(page.key)}
                className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                  activePage === page.key
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {page.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Production demo</p>
                <h2 className="text-2xl font-semibold text-slate-950">{pages.find((page) => page.key === activePage)?.label}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton onClick={() => triggerCall(selectedLead)}>Trigger AI Call</ActionButton>
                <ActionButton onClick={() => sendWhatsApp(selectedLead)}>Send WhatsApp</ActionButton>
                <ActionButton variant="dark" onClick={() => bookVisit(selectedLead)}>
                  Book Visit
                </ActionButton>
              </div>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {pages.map((page) => (
                <button
                  key={page.key}
                  type="button"
                  onClick={() => setActivePage(page.key)}
                  className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium ${
                    activePage === page.key ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {page.label}
                </button>
              ))}
            </div>
          </header>

          <div className="px-4 py-6 lg:px-8">
            {activePage === "overview" && renderOverview()}
            {activePage === "leads" && renderLeads()}
            {activePage === "conversations" && renderConversations()}
            {activePage === "bookings" && renderBookings()}
            {activePage === "catalog" && renderCatalog()}
            {activePage === "media" && renderMedia()}
            {activePage === "calls" && renderCalls()}
            {activePage === "handoff" && renderHandoff()}
            {activePage === "followups" && renderFollowups()}
            {activePage === "analytics" && renderAnalytics()}
            {activePage === "settings" && renderSettings()}
          </div>
        </main>
      </div>
    </div>
  );

  function renderOverview() {
    const stats = [
      { label: "New leads", value: metrics.newLeads, detail: "Web forms and non-WhatsApp sources", page: "leads" as PageKey },
      { label: "Hot leads", value: metrics.hot, detail: "Score 80+ and not opted out", page: "leads" as PageKey },
      { label: "Needs follow-up", value: metrics.followup, detail: "Open follow-up tasks", page: "followups" as PageKey },
      { label: "Booked visits", value: metrics.booked, detail: "Booked or confirmed appointments", page: "bookings" as PageKey },
      { label: "AI calls queued", value: metrics.callsQueued, detail: "Bolna calls waiting", page: "calls" as PageKey },
      { label: "Human handoff", value: metrics.escalations, detail: "Open or in-progress escalations", page: "handoff" as PageKey },
      { label: "WA window open", value: metrics.openWindow, detail: "Free-form reply allowed", page: "conversations" as PageKey },
      { label: "Failed workflows", value: metrics.failed, detail: "No current failures in demo", page: "settings" as PageKey },
    ];

    return (
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <button
              key={stat.label}
              type="button"
              onClick={() => setActivePage(stat.page)}
              className="min-h-32 rounded-md border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-slate-400"
            >
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{stat.value}</p>
              <p className="mt-2 text-sm text-slate-500">{stat.detail}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <Section title="Priority Queue" description="Sorted by urgency: handoff, hot score, due follow-up, and open WhatsApp window.">
            <div className="divide-y divide-slate-200">
              {leads
                .slice()
                .sort((a, b) => Number(b.status === "Human Takeover") - Number(a.status === "Human Takeover") || b.score - a.score)
                .map((lead) => (
                  <LeadRow key={lead.id} lead={lead} />
                ))}
            </div>
          </Section>

          <Section title="AI Activity" description="Last visible system actions and dashboard action payloads.">
            <div className="space-y-3">
              {actionLog.map((event) => (
                <div key={event.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{event.action}</p>
                    <span className="text-xs text-slate-500">{event.time}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{event.detail}</p>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <Section title="Pipeline Snapshot" description="A compact status view for managers.">
          <div className="grid gap-3 md:grid-cols-4">
            {(["New", "Engaged", "Needs Follow Up", "Booked", "Human Takeover", "Nurture", "Cold", "Opt Out"] as LeadStatus[]).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    setActivePage("leads");
                  }}
                  className="rounded-md border border-slate-200 bg-white p-3 text-left hover:border-slate-400"
                >
                  <Badge tone={statusTone[status]}>{status}</Badge>
                  <p className="mt-3 text-2xl font-semibold">{leads.filter((lead) => lead.status === status).length}</p>
                </button>
              ),
            )}
          </div>
        </Section>
      </div>
    );
  }

  function renderLeads() {
    return (
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <Section title="Lead Workbench" description="Filter, assign, message, call, book, pause AI, or opt-out leads.">
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {(["All", "New", "Engaged", "Needs Follow Up", "Booked", "Human Takeover", "Nurture", "Cold", "Opt Out"] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 rounded-md border px-3 py-2 text-sm font-medium ${
                    statusFilter === status
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {status}
                </button>
              ),
            )}
          </div>
          <div className="divide-y divide-slate-200">
            {filteredLeads.map((lead) => (
              <LeadRow key={lead.id} lead={lead} />
            ))}
          </div>
        </Section>

        <LeadDetail lead={selectedLead} />
      </div>
    );
  }

  function renderConversations() {
    return (
      <div className="grid gap-6 xl:grid-cols-[300px_1fr_360px]">
        <Section title="Inbox" description="WhatsApp conversations with AI state and window status.">
          <div className="space-y-2">
            {leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => setSelectedLeadId(lead.id)}
                className={`w-full rounded-md border p-3 text-left ${
                  selectedLeadId === lead.id ? "border-slate-950 bg-slate-50" : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-slate-950">{lead.name}</p>
                  <Badge tone={lead.whatsappWindow === "open" ? "green" : "amber"}>{lead.windowTime}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{lead.lastMessage}</p>
              </button>
            ))}
          </div>
        </Section>

        <Section title={`${selectedLead.name} - WhatsApp Thread`} description="Human-safe composer respects window, template, and opt-out rules.">
          <div className="space-y-3">
            <MessageBubble direction="in">Looking for 3 BHK near Kokapet, please share floor plan and price.</MessageBubble>
            <MessageBubble direction="out">
              Sure, I can help. Are you looking mainly around Kokapet or Neopolis and is your budget around 2-3 Cr?
            </MessageBubble>
            <MessageBubble direction="in">{selectedLead.lastMessage}</MessageBubble>
          </div>
          <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge tone={selectedLead.whatsappWindow === "open" ? "green" : "amber"}>
                {selectedLead.whatsappWindow === "open" ? "Free-form allowed" : "Template required"}
              </Badge>
              {selectedLead.aiPaused && <Badge tone="red">AI paused</Badge>}
              {selectedLead.optOut && <Badge tone="red">Opt-out</Badge>}
            </div>
            <textarea
              value={messageDraft}
              onChange={(event) => setMessageDraft(event.target.value)}
              placeholder={selectedLead.optOut ? "Outbound disabled for opted-out lead" : "Write a human reply or use the AI suggested next action"}
              disabled={selectedLead.optOut}
              className="min-h-28 w-full resize-none rounded-md border border-slate-200 bg-white p-3 text-sm outline-none focus:border-slate-500 disabled:bg-slate-100"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <ActionButton disabled={selectedLead.optOut} onClick={() => sendWhatsApp(selectedLead)}>
                {selectedLead.whatsappWindow === "open" ? "Send Text" : "Send Template"}
              </ActionButton>
              <ActionButton disabled={selectedLead.optOut} onClick={() => logAction("Send media", `Would call media lookup and sender for ${selectedLead.name}.`)}>
                Send Media
              </ActionButton>
              <ActionButton onClick={() => bookVisit(selectedLead)}>Book Visit</ActionButton>
              <ActionButton onClick={() => escalateLead(selectedLead)}>Escalate</ActionButton>
              <ActionButton onClick={() => pauseOrResumeAi(selectedLead)}>{selectedLead.aiPaused ? "Resume AI" : "Pause AI"}</ActionButton>
            </div>
          </div>
        </Section>

        <LeadMemoryPanel lead={selectedLead} />
      </div>
    );
  }

  function renderBookings() {
    return (
      <div className="space-y-6">
        <div className="grid gap-3 md:grid-cols-4">
          <MiniMetric label="Today" value={1} />
          <MiniMetric label="Upcoming" value={bookings.length} />
          <MiniMetric label="Needs confirmation" value={bookings.filter((booking) => booking.reminder === "Pending").length} />
          <MiniMetric label="No-show risk" value={1} />
        </div>
        <Section title="Booking Queue" description="Confirm, reschedule, cancel, complete, no-show, and notify staff.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="py-3">Time</th>
                  <th>Lead</th>
                  <th>Project</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className="py-3 font-medium">{booking.startsAt}</td>
                    <td>{leadName(booking.leadId)}</td>
                    <td>{booking.project}</td>
                    <td>{booking.location}</td>
                    <td>
                      <Badge tone={booking.status === "Confirmed" || booking.status === "Booked" ? "green" : "amber"}>{booking.status}</Badge>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <ActionButton onClick={() => updateBooking(booking.id, "Confirmed")}>Confirm</ActionButton>
                        <ActionButton onClick={() => updateBooking(booking.id, "Tentative")}>Reschedule</ActionButton>
                        <ActionButton onClick={() => updateBooking(booking.id, "Completed")}>Completed</ActionButton>
                        <ActionButton onClick={() => updateBooking(booking.id, "No-show")}>No-show</ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    );
  }

  function renderCatalog() {
    return (
      <Section title="Approved Catalog" description="The AI can only recommend active catalog items with verified facts.">
        <div className="mb-4 flex flex-wrap gap-2">
          <ActionButton onClick={() => logAction("Add catalog item", "Would open server-side catalog item form.")}>Add Item</ActionButton>
          <ActionButton onClick={() => logAction("Refresh catalog", "Would read latest catalog_items and media count from Supabase.")}>
            Refresh
          </ActionButton>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {projects.map((project) => (
            <div key={project.id} className="rounded-md border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">{project.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{project.description}</p>
                </div>
                <Badge tone={project.status === "Active" ? "green" : "slate"}>{project.status}</Badge>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Info label="Location" value={project.location} />
                <Info label="Price" value={project.price} />
                <Info label="Type" value={project.type} />
                <Info label="Media" value={`${project.mediaCount} approved assets`} />
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <ActionButton onClick={() => logAction("Edit catalog", `Would update ${project.name} in catalog_items.`)}>Edit</ActionButton>
                <ActionButton onClick={() => logAction("View matching leads", `Would filter leads by interest in ${project.name}.`)}>
                  Matching Leads
                </ActionButton>
                <ActionButton onClick={() => setActivePage("media")}>Attach Media</ActionButton>
              </div>
            </div>
          ))}
        </div>
      </Section>
    );
  }

  function renderMedia() {
    return (
      <Section title="Approved Media Library" description="Only approved, channel-allowed, non-expired media should be available to AI tools.">
        <div className="mb-4 flex flex-wrap gap-2">
          <ActionButton onClick={() => logAction("Upload media", "Would upload through server route, then create media_assets row.")}>Upload</ActionButton>
          <ActionButton onClick={() => logAction("Send test media", "Would call WhatsApp sender with internal test number.")}>Send Test</ActionButton>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {mediaAssets.map((asset) => (
            <div key={asset.id} className="rounded-md border border-slate-200 bg-white p-4">
              <div className="flex h-28 items-center justify-center rounded-md border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-500">
                {asset.type}
              </div>
              <h3 className="mt-3 font-semibold text-slate-950">{asset.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{asset.project}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={asset.status === "Approved" ? "green" : asset.status === "Review" ? "amber" : "slate"}>{asset.status}</Badge>
                <Badge tone="blue">{asset.channels}</Badge>
              </div>
              <p className="mt-3 text-sm text-slate-500">Expiry: {asset.expiry}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ActionButton onClick={() => logAction("Approve media", `${asset.title} approval update would write media_assets.`)}>Approve</ActionButton>
                <ActionButton onClick={() => logAction("Copy media URL", `${asset.title} URL copied in production UI.`)}>Copy URL</ActionButton>
              </div>
            </div>
          ))}
        </div>
      </Section>
    );
  }

  function renderCalls() {
    return (
      <Section title="AI Calling Queue" description="Bolna calls use the same lead memory and catalog context as WhatsApp.">
        <div className="divide-y divide-slate-200">
          {calls.map((call) => {
            const lead = leads.find((item) => item.id === call.leadId) ?? leads[0];
            return (
              <div key={call.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_160px_1fr_auto] lg:items-center">
                <div>
                  <p className="font-semibold text-slate-950">{lead.name}</p>
                  <p className="text-sm text-slate-500">{call.outcome}</p>
                </div>
                <Badge tone={call.status === "Completed" ? "green" : call.status === "Needs Review" ? "red" : "amber"}>{call.status}</Badge>
                <p className="text-sm text-slate-600">{call.nextAction}</p>
                <div className="flex flex-wrap gap-2">
                  <ActionButton onClick={() => triggerCall(lead)}>Retry</ActionButton>
                  <ActionButton onClick={() => bookVisit(lead)}>Book From Call</ActionButton>
                  <ActionButton onClick={() => escalateLead(lead)}>Escalate</ActionButton>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    );
  }

  function renderHandoff() {
    return (
      <Section title="Human Handoff Queue" description="High-stakes, low-confidence, negotiation, angry, or human-requested conversations.">
        <div className="space-y-3">
          {escalations.map((item) => {
            const lead = leads.find((entry) => entry.id === item.leadId) ?? leads[0];
            return (
              <div key={item.id} className="rounded-md border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{lead.name}</h3>
                      <Badge tone={item.priority === "High" ? "red" : "amber"}>{item.priority}</Badge>
                      <Badge tone={item.status === "Resolved" ? "green" : "red"}>{item.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{item.reason}</p>
                    <p className="mt-1 text-sm text-slate-500">Waiting {item.waiting}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ActionButton onClick={() => acceptEscalation(item.id, lead)}>Accept</ActionButton>
                    <ActionButton onClick={() => resolveEscalation(item.id, lead)}>Resolve</ActionButton>
                    <ActionButton onClick={() => sendWhatsApp(lead, "A ThinkBig consultant is taking over and will help you personally.")}>
                      Send Intro
                    </ActionButton>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    );
  }

  function renderFollowups() {
    return (
      <Section title="Follow-up Tasks" description="No-reply, nurture, post-call, booking reminder, and no-show recovery tasks.">
        <div className="divide-y divide-slate-200">
          {followUps.map((task) => {
            const lead = leads.find((item) => item.id === task.leadId) ?? leads[0];
            return (
              <div key={task.id} className="grid gap-3 py-4 lg:grid-cols-[1fr_160px_120px_auto] lg:items-center">
                <div>
                  <p className="font-semibold">{lead.name}</p>
                  <p className="text-sm text-slate-500">{task.reason}</p>
                </div>
                <p className="text-sm font-medium text-slate-700">{task.type}</p>
                <Badge tone={task.status === "Open" ? "amber" : "slate"}>{task.status}</Badge>
                <div className="flex flex-wrap gap-2">
                  <ActionButton onClick={() => runFollowup(task.id, lead)}>Run Now</ActionButton>
                  <ActionButton onClick={() => skipFollowup(task.id, lead)}>Skip</ActionButton>
                  <ActionButton onClick={() => escalateLead(lead)}>Assign Human</ActionButton>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    );
  }

  function renderAnalytics() {
    const conversion = Math.round((bookings.length / leads.length) * 100);
    return (
      <div className="space-y-6">
        <div className="grid gap-3 md:grid-cols-4">
          <MiniMetric label="Booking rate" value={`${conversion}%`} />
          <MiniMetric label="AI call conversion" value="34%" />
          <MiniMetric label="Human takeover" value={`${metrics.escalations}`} />
          <MiniMetric label="Opt-out rate" value="0%" />
        </div>
        <Section title="Source Performance" description="V1 calculations can come from Supabase; later versions should use materialized views.">
          <div className="grid gap-3 md:grid-cols-3">
            {["Web Form", "WhatsApp", "NRI Showcase", "Instagram Lead"].map((source) => (
              <div key={source} className="rounded-md border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-500">{source}</p>
                <p className="mt-2 text-2xl font-semibold">{leads.filter((lead) => lead.source === source).length}</p>
                <p className="mt-1 text-sm text-slate-500">Leads captured</p>
              </div>
            ))}
          </div>
        </Section>
      </div>
    );
  }

  function renderSettings() {
    const integrations = [
      ["Supabase", "Connected", "Reads lead memory, catalog, bookings, calls."],
      ["YCloud WhatsApp", "Needs credentials", "Configured in n8n Set Config and credentials."],
      ["Bolna", "Needs credentials", "Voice agent uses catalog, booking, and transfer tools."],
      ["LLM Provider", "Needs credentials", "Used by n8n AI Agent nodes, not browser."],
    ];

    return (
      <div className="space-y-6">
        <Section title="Integration Health" description="Show provider state without exposing secrets in the browser.">
          <div className="grid gap-3 md:grid-cols-2">
            {integrations.map(([name, state, detail]) => (
              <div key={name} className="rounded-md border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{name}</h3>
                  <Badge tone={state === "Connected" ? "green" : "amber"}>{state}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-500">{detail}</p>
                <div className="mt-4 flex gap-2">
                  <ActionButton onClick={() => logAction("Test integration", `Would test ${name} through a server-side route.`)}>Test</ActionButton>
                  <ActionButton onClick={() => logAction("View logs", `Would open provider logs for ${name}.`)}>View Logs</ActionButton>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="AI Playbook Controls" description="Business-safe prompt controls. Raw prompt belongs in advanced admin mode.">
          <div className="grid gap-3 md:grid-cols-3">
            <SettingBlock title="Personality" value="Calm, proactive real estate advisor" />
            <SettingBlock title="CTA Style" value="Move toward site visit when fit is clear" />
            <SettingBlock title="Escalation Rules" value="Negotiation, legal, finance, angry, low confidence" />
            <SettingBlock title="Follow-up Delay" value="2h, 24h, 72h, then nurture" />
            <SettingBlock title="Forbidden Claims" value="No invented price, legal, ROI, or availability claims" />
            <SettingBlock title="Media Policy" value="Approved assets only" />
          </div>
        </Section>
      </div>
    );
  }

  function updateBooking(bookingId: string, status: Booking["status"]) {
    setBookings((current) => current.map((booking) => (booking.id === bookingId ? { ...booking, status } : booking)));
    logAction("Update booking", `Booking set to ${status}. Would write bookings and trigger notification if required.`);
  }

  function acceptEscalation(escalationId: string, lead: Lead) {
    setEscalations((current) => current.map((item) => (item.id === escalationId ? { ...item, status: "In Progress" } : item)));
    updateLead(lead.id, { assignedTo: "ThinkBig Sales Team", aiPaused: true });
    logAction("Accept handoff", `${lead.name} assigned and AI paused.`);
  }

  function resolveEscalation(escalationId: string, lead: Lead) {
    setEscalations((current) => current.map((item) => (item.id === escalationId ? { ...item, status: "Resolved" } : item)));
    logAction("Resolve handoff", `${lead.name} handoff resolved. Resume AI remains optional.`);
  }

  function runFollowup(taskId: string, lead: Lead) {
    setFollowUps((current) =>
      current.map((task) => (task.id === taskId ? { ...task, attempts: task.attempts + 1, status: "Done" } : task)),
    );
    logAction("Run follow-up", `Would call no-reply follow-up workflow for ${lead.name}.`);
  }

  function skipFollowup(taskId: string, lead: Lead) {
    setFollowUps((current) => current.map((task) => (task.id === taskId ? { ...task, status: "Skipped" } : task)));
    logAction("Skip follow-up", `${lead.name} follow-up skipped.`);
  }

  function LeadRow({ lead }: { lead: Lead }) {
    return (
      <div className="grid gap-3 py-4 lg:grid-cols-[1fr_130px_130px_1.35fr_auto] lg:items-center">
        <button type="button" onClick={() => setSelectedLeadId(lead.id)} className="text-left">
          <p className="font-semibold text-slate-950">{lead.name}</p>
          <p className="text-sm text-slate-500">{lead.phone}</p>
          <p className="text-xs text-slate-400">{lead.source}</p>
        </button>
        <Badge tone={statusTone[lead.status]}>{lead.status}</Badge>
        <div>
          <p className="text-sm font-semibold">Score {lead.score}</p>
          <p className="text-xs text-slate-500">{lead.lastActivity}</p>
        </div>
        <p className="text-sm text-slate-600">{lead.nextBestAction}</p>
        <div className="flex flex-wrap gap-2">
          <ActionButton onClick={() => setSelectedLeadId(lead.id)}>Open</ActionButton>
          <ActionButton onClick={() => assignLead(lead)}>Assign</ActionButton>
          <ActionButton onClick={() => sendWhatsApp(lead)}>WhatsApp</ActionButton>
          <ActionButton onClick={() => triggerCall(lead)}>Call</ActionButton>
        </div>
      </div>
    );
  }

  function LeadDetail({ lead }: { lead: Lead }) {
    return (
      <Section title="Lead Detail" description="Shared WhatsApp, voice, booking, and memory context.">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone[lead.status]}>{lead.status}</Badge>
          <Badge tone={lead.whatsappWindow === "open" ? "green" : "amber"}>{lead.windowTime}</Badge>
          {lead.aiPaused && <Badge tone="red">AI paused</Badge>}
          {lead.optOut && <Badge tone="red">Opt-out</Badge>}
        </div>
        <h3 className="mt-4 text-xl font-semibold">{lead.name}</h3>
        <p className="text-sm text-slate-500">{lead.phone}</p>
        <div className="mt-4 grid gap-3">
          <Info label="Requirement" value={lead.requirement} />
          <Info label="Budget" value={lead.budget} />
          <Info label="Timeline" value={lead.timeline} />
          <Info label="Recommended" value={lead.recommendation} />
          <Info label="Objection" value={lead.objection} />
          <Info label="Confidence" value={`${lead.confidence}%`} />
        </div>
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-950">AI Summary</p>
          <p className="mt-1 text-sm text-slate-600">{lead.summary}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <ActionButton onClick={() => sendWhatsApp(lead)}>Send</ActionButton>
          <ActionButton onClick={() => triggerCall(lead)}>AI Call</ActionButton>
          <ActionButton onClick={() => bookVisit(lead)}>Book</ActionButton>
          <ActionButton onClick={() => escalateLead(lead)}>Escalate</ActionButton>
          <ActionButton onClick={() => pauseOrResumeAi(lead)}>{lead.aiPaused ? "Resume AI" : "Pause AI"}</ActionButton>
          <ActionButton variant="danger" onClick={() => markOptOut(lead)}>
            Opt-out
          </ActionButton>
        </div>
      </Section>
    );
  }

  function LeadMemoryPanel({ lead }: { lead: Lead }) {
    return (
      <Section title="Lead Memory" description="The same summary should be used by WhatsApp AI and calling AI.">
        <div className="space-y-3">
          <Info label="Requirement" value={lead.requirement} />
          <Info label="Budget" value={lead.budget} />
          <Info label="Timeline" value={lead.timeline} />
          <Info label="Objection" value={lead.objection} />
          <Info label="Next best action" value={lead.nextBestAction} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <ActionButton onClick={() => logAction("Edit memory", `Would update lead_memory for ${lead.name}.`)}>Edit Summary</ActionButton>
          <ActionButton onClick={() => logAction("Sync memory", `Would call 05_internal_memory_update for ${lead.name}.`)}>
            Sync Memory
          </ActionButton>
        </div>
      </Section>
    );
  }
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 border-b border-slate-200 pb-3">
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {children}
    </section>
  );
}

function ActionButton({
  children,
  onClick,
  variant = "light",
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  variant?: "light" | "dark" | "danger";
  disabled?: boolean;
}) {
  const styles = {
    light: "border-slate-200 bg-white text-slate-700 hover:border-slate-400",
    dark: "border-slate-950 bg-slate-950 text-white hover:bg-slate-800",
    danger: "border-red-200 bg-red-50 text-red-700 hover:border-red-300",
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-9 rounded-md border px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
    >
      {children}
    </button>
  );
}

function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "blue" | "green" | "amber" | "red" | "slate" | "purple" }) {
  const tones = {
    blue: "border-blue-200 bg-blue-50 text-blue-700",
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    red: "border-red-200 bg-red-50 text-red-700",
    slate: "border-slate-200 bg-slate-100 text-slate-700",
    purple: "border-violet-200 bg-violet-50 text-violet-700",
  };
  return <span className={`inline-flex rounded-md border px-2 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm text-slate-700">{value}</dd>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function SettingBlock({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-2 text-sm text-slate-600">{value}</p>
    </div>
  );
}

function MessageBubble({ direction, children }: { direction: "in" | "out"; children: ReactNode }) {
  return (
    <div className={`flex ${direction === "out" ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[78%] rounded-md border px-3 py-2 text-sm ${
          direction === "out" ? "border-slate-900 bg-slate-950 text-white" : "border-slate-200 bg-slate-50 text-slate-700"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
