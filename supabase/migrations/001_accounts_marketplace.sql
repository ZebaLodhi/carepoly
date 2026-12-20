-- ============================================================
-- 001 — Accounts, daycare marketplace and security fixes
-- Run once in the Supabase SQL Editor AFTER supabase/schema.sql.
-- It is written to be safe to re-run.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Bug fix: /api/inquiries writes provider_interest, which
--    schema.sql never created, so inserts would be rejected.
-- ------------------------------------------------------------
alter table parent_inquiries add column if not exists provider_interest text;

-- ------------------------------------------------------------
-- 2. Admin check that does not recurse.
--    The original "Admins can view all profiles" policy queried
--    profiles from inside a profiles policy, which makes Postgres
--    fail with "infinite recursion detected in policy".
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- True only when the caller is a signed-in end user (not the
-- service role, and not the SQL editor).
create or replace function public.is_end_user()
returns boolean
language sql stable
as $$
  select coalesce(auth.role(), '') in ('authenticated', 'anon');
$$;

drop policy if exists "Admins can view all profiles" on profiles;
create policy "Admins can view all profiles" on profiles for select using (public.is_admin());

drop policy if exists "Admins can manage all inquiries" on parent_inquiries;
create policy "Admins can manage all inquiries" on parent_inquiries for all using (public.is_admin());

drop policy if exists "Admins can manage all providers" on providers;
create policy "Admins can manage all providers" on providers for all using (public.is_admin());

drop policy if exists "Admins can manage all leads" on leads;
create policy "Admins can manage all leads" on leads for all using (public.is_admin());

drop policy if exists "Admins can manage all tours" on tours;
create policy "Admins can manage all tours" on tours for all using (public.is_admin());

drop policy if exists "Admins can manage all invoices" on invoices;
create policy "Admins can manage all invoices" on invoices for all using (public.is_admin());

-- audit_log had no row level security at all.
alter table audit_log enable row level security;

-- ------------------------------------------------------------
-- 3. Sign-up can only create parent or provider accounts.
--    Before, any visitor could sign up with role "admin".
--    Admins are promoted by hand (see README / instructions).
-- ------------------------------------------------------------
create or replace function handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  requested text := new.raw_user_meta_data->>'role';
begin
  insert into public.profiles (id, role, full_name, email)
  values (
    new.id,
    case when requested in ('parent', 'provider') then requested::user_role else 'parent' end,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 200),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Users may edit their own name/phone, but never their role or email.
create or replace function protect_profile_columns()
returns trigger
language plpgsql
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    new.id := old.id;
    new.role := old.role;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile on profiles;
create trigger trg_protect_profile before update on profiles
  for each row execute function protect_profile_columns();

-- ------------------------------------------------------------
-- 4. Daycare owners cannot approve or verify themselves, or
--    change their referral terms.
-- ------------------------------------------------------------
create or replace function protect_provider_columns()
returns trigger
language plpgsql
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    -- Claiming an unowned listing is allowed. End users can only reach
    -- unowned rows through claim_my_records(): the update policy only
    -- lets them touch rows where owner_id = auth.uid().
    if not (old.owner_id is null and new.owner_id = auth.uid()) then
      new.owner_id := old.owner_id;
    end if;
    new.slug := old.slug;
    new.is_approved := old.is_approved;
    new.approval_date := old.approval_date;
    new.rejection_reason := old.rejection_reason;
    new.verified_by_carepoly := old.verified_by_carepoly;
    new.verification_date := old.verification_date;
    new.verification_notes := old.verification_notes;
    new.license_source := old.license_source;
    new.referral_agreement_accepted := old.referral_agreement_accepted;
    new.referral_agreement_date := old.referral_agreement_date;
    new.referral_fee_type := old.referral_fee_type;
    new.referral_fee_amount := old.referral_fee_amount;
    new.referral_fee_percentage := old.referral_fee_percentage;
    new.referral_fee_weeks := old.referral_fee_weeks;
    new.referral_fee_notes := old.referral_fee_notes;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_provider on providers;
create trigger trg_protect_provider before update on providers
  for each row execute function protect_provider_columns();

-- ------------------------------------------------------------
-- 5. Hide private daycare columns from the public API.
--    Row security only limits rows; without this, anyone with
--    the public key could read referral fees and admin notes.
-- ------------------------------------------------------------
revoke select on providers from anon, authenticated;
grant select (
  id, slug, business_name, director_name, email, phone, website,
  street_address, city, state, zip_code, latitude, longitude,
  business_type, license_number, licensing_authority, license_expiration_date,
  license_status, license_source, enrollment_capacity,
  ages_min_months, ages_max_months, curriculum, languages,
  meals_provided, meal_details, outdoor_play, transportation, special_programs,
  operating_hours, tuition_infant_monthly, tuition_toddler_monthly,
  tuition_preschool_monthly, tuition_school_age_monthly, registration_fee,
  tuition_notes, logo_url, photos, video_tour_url, description,
  openings, availability_updated_at, waitlist_available,
  verified_by_carepoly, verification_date, is_active, is_approved,
  created_at, updated_at
) on providers to anon, authenticated;

-- ------------------------------------------------------------
-- 6. Link existing records to new accounts by confirmed email.
--    A daycare that applied before having an account, or a parent
--    who sent an inquiry as a guest, sees those records after
--    signing up with the same (confirmed) email address.
-- ------------------------------------------------------------
create or replace function public.claim_my_records()
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  confirmed_email text;
  my_role user_role;
begin
  if auth.uid() is null then
    return;
  end if;

  select lower(u.email) into confirmed_email
  from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null;

  if confirmed_email is null then
    return;
  end if;

  select role into my_role from profiles where id = auth.uid();

  if my_role = 'provider' then
    update providers set owner_id = auth.uid()
    where owner_id is null and lower(email) = confirmed_email;
  elsif my_role = 'parent' then
    update parent_inquiries set parent_id = auth.uid()
    where parent_id is null and lower(guest_email) = confirmed_email;
  end if;
end;
$$;

revoke execute on function public.claim_my_records() from anon;

-- ------------------------------------------------------------
-- 7. Reviews (moderated by CarePoly before they appear)
-- ------------------------------------------------------------
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  parent_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  body text not null check (char_length(body) between 10 and 4000),
  status text not null default 'pending' check (status in ('pending', 'published', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, parent_id)
);

create index if not exists idx_reviews_provider on reviews(provider_id, status);
alter table reviews enable row level security;

drop policy if exists "Anyone can read published reviews" on reviews;
create policy "Anyone can read published reviews" on reviews
  for select using (status = 'published');

drop policy if exists "Parents can read own reviews" on reviews;
create policy "Parents can read own reviews" on reviews
  for select using (parent_id = auth.uid());

drop policy if exists "Parents can submit reviews" on reviews;
create policy "Parents can submit reviews" on reviews
  for insert with check (
    parent_id = auth.uid()
    and status = 'pending'
    and exists (select 1 from profiles where id = auth.uid() and role = 'parent')
  );

drop policy if exists "Parents can delete own reviews" on reviews;
create policy "Parents can delete own reviews" on reviews
  for delete using (parent_id = auth.uid());

drop policy if exists "Admins can manage reviews" on reviews;
create policy "Admins can manage reviews" on reviews for all using (public.is_admin());

drop trigger if exists trg_reviews_updated on reviews;
create trigger trg_reviews_updated before update on reviews
  for each row execute function update_updated_at();

-- ------------------------------------------------------------
-- 8. Tour requests (parent asks; a CarePoly guide arranges it)
-- ------------------------------------------------------------
create table if not exists tour_requests (
  id uuid primary key default uuid_generate_v4(),
  parent_id uuid not null references profiles(id) on delete cascade,
  provider_id uuid not null references providers(id) on delete cascade,
  child_age_months int check (child_age_months between 0 and 216),
  preferred_times text check (char_length(preferred_times) <= 500),
  notes text check (char_length(notes) <= 1000),
  status text not null default 'requested'
    check (status in ('requested', 'scheduled', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tour_requests_status on tour_requests(status, created_at);
alter table tour_requests enable row level security;

drop policy if exists "Parents can read own tour requests" on tour_requests;
create policy "Parents can read own tour requests" on tour_requests
  for select using (parent_id = auth.uid());

drop policy if exists "Parents can create tour requests" on tour_requests;
create policy "Parents can create tour requests" on tour_requests
  for insert with check (
    parent_id = auth.uid()
    and status = 'requested'
    and admin_notes is null
    and exists (select 1 from profiles where id = auth.uid() and role = 'parent')
  );

drop policy if exists "Parents can cancel own tour requests" on tour_requests;
create policy "Parents can cancel own tour requests" on tour_requests
  for update using (parent_id = auth.uid())
  with check (parent_id = auth.uid() and status = 'cancelled');

drop policy if exists "Admins can manage tour requests" on tour_requests;
create policy "Admins can manage tour requests" on tour_requests for all using (public.is_admin());

-- Parents may only change status when cancelling; keep everything else.
create or replace function protect_tour_request_columns()
returns trigger
language plpgsql
as $$
begin
  if public.is_end_user() and not public.is_admin() then
    new.parent_id := old.parent_id;
    new.provider_id := old.provider_id;
    new.child_age_months := old.child_age_months;
    new.preferred_times := old.preferred_times;
    new.notes := old.notes;
    new.admin_notes := old.admin_notes;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_tour_request on tour_requests;
create trigger trg_protect_tour_request before update on tour_requests
  for each row execute function protect_tour_request_columns();

drop trigger if exists trg_tour_requests_updated on tour_requests;
create trigger trg_tour_requests_updated before update on tour_requests
  for each row execute function update_updated_at();

-- ------------------------------------------------------------
-- 9. Messages between a parent and their CarePoly guide.
--    One thread per parent; a message can mention a daycare.
-- ------------------------------------------------------------
create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  parent_id uuid not null references profiles(id) on delete cascade,
  sender_id uuid references profiles(id) on delete set null,
  from_carepoly boolean not null default false,
  provider_id uuid references providers(id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_thread on messages(parent_id, created_at);
alter table messages enable row level security;

drop policy if exists "Parents can read own thread" on messages;
create policy "Parents can read own thread" on messages
  for select using (parent_id = auth.uid());

drop policy if exists "Parents can write to own thread" on messages;
create policy "Parents can write to own thread" on messages
  for insert with check (
    parent_id = auth.uid()
    and sender_id = auth.uid()
    and from_carepoly = false
    and read_at is null
  );

drop policy if exists "Admins can manage messages" on messages;
create policy "Admins can manage messages" on messages for all using (public.is_admin());

-- ------------------------------------------------------------
-- 10. Public storage bucket for daycare photos.
--     Uploads go through the server after an ownership check.
-- ------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public)
    values ('provider-photos', 'provider-photos', true)
    on conflict (id) do nothing;
  end if;
end;
$$;
