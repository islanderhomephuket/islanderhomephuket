-- Confidential visa service records — internal only.
--
-- Everything in this table came from a service provider, not from a
-- government publication, and none of it may ever reach a public page. The
-- site's public client uses the anon key; RLS is enabled below with NO policy
-- granting anon or authenticated anything, so the default deny applies and
-- the anon key reads zero rows. Only the server-side service-role client,
-- behind the /admin login, can see this table.
--
-- Two columns are deliberately kept apart: membership_duration_years (20) and
-- membership_fee_thb (6000). They are different units and must never be
-- rendered as "THB 6,000 for 20 years" by accident, so nothing in the schema
-- joins them.
--
-- No passport scans or immigration documents are stored here or anywhere else
-- in the database: required_documents holds the NAMES of documents, not files.

create table if not exists public.visa_service_records (
  id                        uuid primary key default gen_random_uuid(),

  provider_name             text not null,
  provider_contact          text,

  membership_programme      text,
  membership_duration_years integer,          -- e.g. 20 (years)
  membership_fee_thb        numeric(12, 2),   -- e.g. 6000 (THB, one-time)
  visa_fee_thb              numeric(12, 2),   -- e.g. 27000 (THB per 12 months)
  government_fees_thb       numeric(12, 2),
  service_fees_thb          numeric(12, 2),

  processing_estimate       text,             -- e.g. "approx. 1 month + 15 days"
  required_documents        text[] default '{}'::text[],
  applicable_property_types text[] default '{}'::text[],
  eligibility_restrictions  text,

  last_verified_on          date,
  internal_comments         text,
  status                    text not null default 'draft'
                              check (status in ('draft', 'verified', 'expired')),

  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

comment on table public.visa_service_records is
  'Internal operational notes from visa service providers. NOT official government requirements. Never exposed on public pages.';
comment on column public.visa_service_records.membership_duration_years is
  'Duration in YEARS. Separate from membership_fee_thb — never combine the two in one phrase.';
comment on column public.visa_service_records.membership_fee_thb is
  'One-time fee in THB. Separate from membership_duration_years.';
comment on column public.visa_service_records.required_documents is
  'Document NAMES only. No files, no passport scans, no immigration documents.';

-- Default deny: RLS on, and not a single policy. The anon key the public site
-- uses can read nothing here; the service-role key bypasses RLS and is only
-- ever used server-side behind the admin login.
alter table public.visa_service_records enable row level security;

create index if not exists visa_service_records_status_idx
  on public.visa_service_records (status, last_verified_on desc);

-- The one record the business has supplied, stored as a draft because none of
-- it has been confirmed against an official source yet.
insert into public.visa_service_records (
  provider_name,
  membership_programme,
  membership_duration_years,
  membership_fee_thb,
  visa_fee_thb,
  processing_estimate,
  required_documents,
  status,
  internal_comments
)
select
  'PENDING — provider name to be filled in',
  'THB 3M property investment long-stay route',
  20,
  6000,
  27000,
  'approx. 1 month + 15 days',
  array[
    'Property title deed',
    'Developer/project payment receipt',
    'Photograph of applicant with the property'
  ],
  'draft',
  'Supplied by the business 11/12/2026. Internal operational notes only — not verified against Immigration Bureau Orders 237/2568 or 238/2568. Membership duration is 20 YEARS; the THB 6,000 is a one-time fee, not a 20-year price.'
where not exists (select 1 from public.visa_service_records);
