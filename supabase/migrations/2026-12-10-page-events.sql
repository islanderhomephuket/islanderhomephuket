-- Page events (views, gallery use, form submits). No cookies, no IP, no user agent.
-- Contact-button clicks stay in contact_clicks.
create table if not exists public.page_events (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  event          text not null check (event in ('view','gallery_open','gallery_photos_3','enquiry_submit','viewing_submit')),
  path           text not null check (char_length(path) <= 300),
  property_ref   text check (char_length(property_ref) <= 60),
  source         text check (char_length(source) <= 100),
  device         text check (device in ('mobile','desktop'))
);
create index if not exists page_events_created_idx on public.page_events(created_at desc);
create index if not exists page_events_ref_idx on public.page_events(property_ref, event);
alter table public.page_events enable row level security;
drop policy if exists "public insert page events" on public.page_events;
create policy "public insert page events" on public.page_events for insert with check (true);
drop policy if exists "auth read page events" on public.page_events;
create policy "auth read page events" on public.page_events for select to authenticated using (true);
