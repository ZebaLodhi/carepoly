-- 004: spam guard for the public parent and daycare forms.
-- Records one row per accepted form submission so the server can limit
-- each visitor to a few submissions per hour. Visitors are stored only as a
-- salted hash of their IP address, never the address itself.
-- Safe to run more than once.

create table if not exists form_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  form text not null,
  created_at timestamptz not null default now()
);

create index if not exists form_attempts_lookup on form_attempts (ip_hash, form, created_at);

-- Only the server (service role) may read or write. No policies = no access
-- for logged-in users or visitors.
alter table form_attempts enable row level security;

-- Keep the table small: drop rows older than a day whenever a row is added.
create or replace function prune_form_attempts() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from form_attempts where created_at < now() - interval '1 day';
  return null;
end $$;

drop trigger if exists form_attempts_prune on form_attempts;
create trigger form_attempts_prune after insert on form_attempts
  for each statement execute function prune_form_attempts();
