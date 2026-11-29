create table if not exists public.site_settings (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  tracking jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  wa_number text not null,
  profession text default '',
  obstacle text default '',
  status text not null default 'Baru',
  notes text default '',
  wa_clicked boolean not null default false,
  utm_source text default '',
  utm_medium text default '',
  utm_campaign text default '',
  utm_content text default '',
  utm_term text default ''
);

create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event_type text not null,
  utm_source text default '',
  utm_campaign text default ''
);

alter table public.site_settings enable row level security;
alter table public.leads enable row level security;
alter table public.funnel_events enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings" on public.site_settings for select using (true);

drop policy if exists "Authenticated can upsert site_settings" on public.site_settings;
create policy "Authenticated can upsert site_settings" on public.site_settings for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "Public can insert leads" on public.leads;
create policy "Public can insert leads" on public.leads for insert with check (true);

drop policy if exists "Authenticated can manage leads" on public.leads;
create policy "Authenticated can manage leads" on public.leads for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "Public can insert funnel_events" on public.funnel_events;
create policy "Public can insert funnel_events" on public.funnel_events for insert with check (true);

drop policy if exists "Authenticated can read funnel_events" on public.funnel_events;
create policy "Authenticated can read funnel_events" on public.funnel_events for select
  using (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public)
values ('lp-images', 'lp-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read lp-images" on storage.objects;
create policy "Public read lp-images" on storage.objects for select using (bucket_id = 'lp-images');

drop policy if exists "Authenticated upload lp-images" on storage.objects;
create policy "Authenticated upload lp-images" on storage.objects for insert
  with check (bucket_id = 'lp-images' and auth.role() = 'authenticated');

drop policy if exists "Authenticated delete lp-images" on storage.objects;
create policy "Authenticated delete lp-images" on storage.objects for delete
  using (bucket_id = 'lp-images' and auth.role() = 'authenticated');
