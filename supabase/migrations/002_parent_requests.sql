-- ============================================================
-- Migration 002: parent requests in the admin queue
-- Run after schema.sql and 001_accounts_marketplace.sql.
-- Safe to run more than once.
-- ============================================================

-- 1. Store the reference number parents are shown (e.g. CP-MXW7M7DY-2H8H)
--    so the team can look a request up by it.
alter table parent_inquiries add column if not exists reference_id text;
create unique index if not exists idx_inquiries_reference
  on parent_inquiries(reference_id) where reference_id is not null;

create index if not exists idx_inquiries_status_created
  on parent_inquiries(status, created_at desc);

-- 2. Internal notes on a request. A separate table, not a column:
--    parents can read every column of their own inquiry, so a notes
--    column would be visible to them.
create table if not exists inquiry_notes (
  inquiry_id uuid primary key references parent_inquiries(id) on delete cascade,
  body text not null,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table inquiry_notes enable row level security;

drop policy if exists "Admins manage inquiry notes" on inquiry_notes;
create policy "Admins manage inquiry notes" on inquiry_notes
  for all using (public.is_admin()) with check (public.is_admin());

-- The app reads and writes notes with the server-side secret key.
grant select, insert, update, delete on inquiry_notes to service_role;
