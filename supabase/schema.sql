-- AI inbound lead operating system schema for Supabase.
-- Run this in the Supabase SQL editor before activating the n8n workflows.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null default 'real_estate',
  timezone text not null default 'Asia/Kolkata',
  default_language text not null default 'en',
  business_hours jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  role text not null default 'consultant',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete cascade,
  name text not null,
  industry text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  name text,
  phone text not null,
  email text,
  source text,
  campaign text,
  status text not null default 'New',
  score integer not null default 0,
  assigned_user_id uuid references public.users(id) on delete set null,
  opt_out boolean not null default false,
  ai_paused boolean not null default false,
  next_best_action text,
  follow_up_due_at timestamptz,
  last_activity_at timestamptz,
  last_inbound_message_at timestamptz,
  whatsapp_window_expires_at timestamptz,
  whatsapp_window_status text not null default 'closed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_status_check check (status in ('New','Engaged','Booked','Needs Follow Up','Nurture','Opt Out','Cold','Human Takeover','Lost'))
);

create unique index if not exists leads_tenant_phone_unique
on public.leads (tenant_id, phone);

create index if not exists leads_status_idx on public.leads (tenant_id, status);
create index if not exists leads_last_activity_idx on public.leads (tenant_id, last_activity_at desc);

create table if not exists public.lead_identities (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  channel text not null,
  provider text,
  external_id text,
  phone text,
  email text,
  created_at timestamptz not null default now()
);

create unique index if not exists lead_identities_external_unique
on public.lead_identities (tenant_id, channel, provider, external_id)
where external_id is not null;

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  channel text not null,
  provider text,
  status text not null default 'open',
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete set null,
  channel text not null,
  provider text,
  direction text not null,
  message_type text not null default 'text',
  body text,
  media_asset_id uuid,
  provider_message_id text,
  status text not null default 'created',
  sent_at timestamptz,
  received_at timestamptz,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists messages_lead_created_idx on public.messages (lead_id, created_at desc);
create unique index if not exists messages_provider_message_unique
on public.messages (provider, provider_message_id)
where provider_message_id is not null;

create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  provider text not null,
  provider_call_id text,
  direction text not null default 'outbound',
  status text not null default 'queued',
  phone_from text,
  phone_to text,
  started_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer,
  transcript text,
  summary text,
  recording_url text,
  extracted_json jsonb,
  next_action text,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists calls_provider_call_unique
on public.calls (provider, provider_call_id)
where provider_call_id is not null;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  booking_type text not null default 'site_visit',
  catalog_item_id uuid,
  staff_user_id uuid references public.users(id) on delete set null,
  branch_or_location text,
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'booked',
  confirmation_sent boolean not null default false,
  reminder_sent boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_lead_starts_idx on public.bookings (lead_id, starts_at desc);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  industry text not null default 'real_estate',
  item_type text not null,
  name text not null,
  description text,
  location text,
  price_text text,
  attributes jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  priority integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists catalog_active_idx on public.catalog_items (tenant_id, active, priority desc);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  catalog_item_id uuid references public.catalog_items(id) on delete set null,
  asset_type text not null,
  title text,
  url text not null,
  language text not null default 'en',
  approval_status text not null default 'approved',
  channel_allowed text[] not null default array['whatsapp'],
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_agents (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  name text not null,
  channel text not null,
  industry text not null default 'real_estate',
  personality jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prompt_versions (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  ai_agent_id uuid references public.ai_agents(id) on delete cascade,
  version text not null,
  system_prompt text not null,
  guidance jsonb not null default '{}'::jsonb,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lead_memory (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  industry text not null default 'multi_vertical',
  structured_json jsonb not null default '{}'::jsonb,
  summary text,
  objections text,
  last_recommendation text,
  next_best_action text,
  confidence numeric(4,3) not null default 0.500,
  updated_by text,
  updated_at timestamptz not null default now()
);

create unique index if not exists lead_memory_tenant_lead_unique
on public.lead_memory (tenant_id, lead_id);

create table if not exists public.lead_scores (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  score integer not null default 0,
  score_reason jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.follow_up_tasks (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  task_type text not null,
  status text not null default 'open',
  due_at timestamptz not null,
  attempted_at timestamptz,
  attempt_count integer not null default 0,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists follow_up_due_idx on public.follow_up_tasks (status, due_at);

create table if not exists public.escalations (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  lead_id uuid references public.leads(id) on delete cascade,
  reason text not null,
  priority text not null default 'high',
  status text not null default 'open',
  assigned_user_id uuid references public.users(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  provider text not null,
  name text not null,
  language text not null default 'en',
  category text,
  status text not null default 'approved',
  body text,
  variables jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists templates_provider_name_language_unique
on public.templates (tenant_id, provider, name, language);

create table if not exists public.provider_connections (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  provider text not null,
  connection_type text not null,
  settings jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  event_type text not null,
  lead_id uuid references public.leads(id) on delete set null,
  provider text,
  provider_event_id text,
  payload jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  processed_at timestamptz,
  status text not null default 'processed',
  created_at timestamptz not null default now()
);

create index if not exists events_lead_time_idx on public.events (lead_id, occurred_at desc);
create index if not exists events_type_time_idx on public.events (tenant_id, event_type, occurred_at desc);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null default 'default_tenant',
  actor_type text not null,
  actor_id text,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  tenant_id text not null default 'default_tenant',
  signature_valid boolean,
  idempotency_key text,
  raw_payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  status text not null default 'received',
  error_message text,
  created_at timestamptz not null default now()
);

create unique index if not exists webhook_deliveries_idempotency_unique
on public.webhook_deliveries (idempotency_key)
where idempotency_key is not null;

drop trigger if exists tenants_set_updated_at on public.tenants;
create trigger tenants_set_updated_at before update on public.tenants for each row execute function public.set_updated_at();

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at before update on public.users for each row execute function public.set_updated_at();

drop trigger if exists teams_set_updated_at on public.teams;
create trigger teams_set_updated_at before update on public.teams for each row execute function public.set_updated_at();

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads for each row execute function public.set_updated_at();

drop trigger if exists conversations_set_updated_at on public.conversations;
create trigger conversations_set_updated_at before update on public.conversations for each row execute function public.set_updated_at();

drop trigger if exists calls_set_updated_at on public.calls;
create trigger calls_set_updated_at before update on public.calls for each row execute function public.set_updated_at();

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings for each row execute function public.set_updated_at();

drop trigger if exists catalog_items_set_updated_at on public.catalog_items;
create trigger catalog_items_set_updated_at before update on public.catalog_items for each row execute function public.set_updated_at();

drop trigger if exists media_assets_set_updated_at on public.media_assets;
create trigger media_assets_set_updated_at before update on public.media_assets for each row execute function public.set_updated_at();

drop trigger if exists ai_agents_set_updated_at on public.ai_agents;
create trigger ai_agents_set_updated_at before update on public.ai_agents for each row execute function public.set_updated_at();

drop trigger if exists follow_up_tasks_set_updated_at on public.follow_up_tasks;
create trigger follow_up_tasks_set_updated_at before update on public.follow_up_tasks for each row execute function public.set_updated_at();

drop trigger if exists escalations_set_updated_at on public.escalations;
create trigger escalations_set_updated_at before update on public.escalations for each row execute function public.set_updated_at();

drop trigger if exists templates_set_updated_at on public.templates;
create trigger templates_set_updated_at before update on public.templates for each row execute function public.set_updated_at();

drop trigger if exists provider_connections_set_updated_at on public.provider_connections;
create trigger provider_connections_set_updated_at before update on public.provider_connections for each row execute function public.set_updated_at();

insert into public.tenants (id, name, industry)
values ('00000000-0000-0000-0000-000000000001', 'Default Tenant', 'real_estate')
on conflict (id) do nothing;
