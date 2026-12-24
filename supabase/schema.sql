-- CarePoly Platform Database Schema
-- Deploy to Supabase SQL Editor or via migrations

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================

create type user_role as enum ('parent', 'provider', 'admin');
create type inquiry_status as enum (
  'submitted', 'reviewing', 'matching', 'recommendations_sent',
  'tours_scheduled', 'tours_completed', 'deciding',
  'enrolled', 'paused', 'closed'
);
create type lead_status as enum (
  'new', 'contacted', 'interested', 'tour_requested', 'tour_confirmed',
  'tour_completed', 'enrollment_pending', 'enrolled',
  'not_interested', 'lost', 'closed'
);
create type tour_status as enum (
  'requested', 'confirmed', 'rescheduled', 'completed',
  'cancelled_by_parent', 'cancelled_by_provider', 'no_show'
);
create type invoice_status as enum (
  'draft', 'sent', 'paid', 'overdue', 'disputed', 'credited', 'cancelled'
);
create type fee_type as enum ('fixed', 'percentage', 'weekly_tuition', 'custom');
create type info_source as enum (
  'verified_by_carepoly', 'supplied_by_provider',
  'government_source', 'awaiting_verification'
);
create type schedule_type as enum ('full_time', 'part_time', 'flexible');
create type daycare_type as enum (
  'center', 'home_based', 'preschool', 'montessori',
  'religious', 'cooperative', 'employer_sponsored', 'other'
);
create type lead_source as enum (
  'google_search', 'facebook', 'instagram', 'google_ads',
  'referral', 'direct', 'partner', 'other'
);

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'parent',
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- PARENT INQUIRIES
-- ============================================================

create table parent_inquiries (
  id uuid primary key default uuid_generate_v4(),
  parent_id uuid references profiles(id) on delete set null,
  -- Can submit without an account
  guest_name text,
  guest_email text,
  guest_phone text,
  -- Location
  zip_code text not null,
  search_radius_miles int default 15,
  -- Children
  children jsonb not null default '[]',
  -- e.g. [{"name":"Emma","dob":"2024-06-15","age_months":30}]
  -- Schedule
  desired_start_date date,
  schedule_type schedule_type default 'full_time',
  preferred_days text[], -- e.g. {'Mon','Tue','Wed','Thu','Fri'}
  preferred_hours_start time,
  preferred_hours_end time,
  -- Preferences
  budget_monthly_min numeric(10,2),
  budget_monthly_max numeric(10,2),
  preferred_daycare_types daycare_type[],
  preferred_curriculum text[], -- e.g. {'montessori','play_based','reggio'}
  language_preferences text[],
  dietary_requirements text,
  special_accommodations text,
  additional_notes text,
  -- Consent
  consent_share_contact boolean not null default false,
  consent_date timestamptz,
  -- Tracking
  status inquiry_status not null default 'submitted',
  assigned_agent_id uuid references profiles(id),
  lead_source lead_source default 'direct',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- PROVIDERS (Daycares & Preschools)
-- ============================================================

create table providers (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references profiles(id) on delete set null,
  -- Basic Info
  business_name text not null,
  slug text unique,
  owner_name text,
  director_name text,
  email text not null,
  phone text,
  website text,
  -- Address
  street_address text,
  city text,
  state text, -- US state code, e.g. TX
  zip_code text not null,
  latitude numeric(10,7),
  longitude numeric(10,7),
  -- Business Details
  business_type daycare_type not null default 'center',
  license_number text,
  licensing_authority text,
  license_expiration_date date,
  license_status text,
  license_source info_source default 'supplied_by_provider',
  -- Capacity
  enrollment_capacity int,
  current_enrollment int,
  -- Program Details
  ages_min_months int default 0,
  ages_max_months int default 144, -- 12 years
  curriculum text[],
  languages text[] default '{"English"}',
  meals_provided boolean default false,
  meal_details text,
  outdoor_play boolean default true,
  transportation boolean default false,
  special_programs text[],
  -- Hours
  operating_hours jsonb,
  -- e.g. {"Mon":{"open":"07:00","close":"18:00"}, ...}
  -- Tuition
  tuition_infant_monthly numeric(10,2),
  tuition_toddler_monthly numeric(10,2),
  tuition_preschool_monthly numeric(10,2),
  tuition_school_age_monthly numeric(10,2),
  registration_fee numeric(10,2),
  tuition_notes text,
  -- Media
  logo_url text,
  photos text[] default '{}',
  video_tour_url text,
  description text,
  -- Availability (updated by provider)
  openings jsonb default '{}',
  -- e.g. {"infant":{"full_time":2,"part_time":1},"toddler":{...}}
  availability_updated_at timestamptz,
  waitlist_available boolean default false,
  -- Referral Agreement
  referral_agreement_accepted boolean default false,
  referral_agreement_date timestamptz,
  referral_fee_type fee_type,
  referral_fee_amount numeric(10,2),
  referral_fee_percentage numeric(5,2),
  referral_fee_weeks int,
  referral_fee_notes text,
  -- Verification
  verified_by_carepoly boolean default false,
  verification_date timestamptz,
  verification_notes text,
  -- Status
  is_active boolean default true,
  is_approved boolean default false,
  approval_date timestamptz,
  rejection_reason text,
  -- Metadata
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_providers_zip on providers(zip_code);
create index idx_providers_state on providers(state);
create index idx_providers_active on providers(is_active, is_approved);

-- ============================================================
-- MATCHES (Parent ↔ Provider)
-- ============================================================

create table matches (
  id uuid primary key default uuid_generate_v4(),
  inquiry_id uuid not null references parent_inquiries(id) on delete cascade,
  provider_id uuid not null references providers(id) on delete cascade,
  -- Match details
  match_score numeric(5,2), -- 0-100
  match_reasons jsonb, -- e.g. ["Within budget","Montessori curriculum","2.1 miles away"]
  -- Manual override
  is_manual boolean default false,
  recommended_by uuid references profiles(id),
  -- Status
  is_recommended boolean default false, -- sent to parent
  recommended_at timestamptz,
  parent_response text, -- 'interested', 'not_interested', 'maybe'
  parent_response_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index idx_matches_unique on matches(inquiry_id, provider_id);

-- ============================================================
-- LEADS (sent to providers)
-- ============================================================

create table leads (
  id uuid primary key default uuid_generate_v4(),
  match_id uuid references matches(id) on delete set null,
  inquiry_id uuid not null references parent_inquiries(id),
  provider_id uuid not null references providers(id),
  -- Lead info (what provider sees)
  child_age_months int,
  desired_start_date date,
  schedule_type schedule_type,
  parent_requirements text,
  -- Status tracking
  status lead_status not null default 'new',
  status_updated_at timestamptz default now(),
  -- Dates
  delivered_at timestamptz not null default now(),
  first_contact_at timestamptz,
  -- Notes
  provider_notes text,
  admin_notes text,
  -- Follow-up
  next_followup_date date,
  followup_count int default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_leads_provider on leads(provider_id, status);
create index idx_leads_inquiry on leads(inquiry_id);

-- ============================================================
-- TOURS
-- ============================================================

create table tours (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid references leads(id) on delete set null,
  inquiry_id uuid not null references parent_inquiries(id),
  provider_id uuid not null references providers(id),
  parent_id uuid references profiles(id),
  -- Scheduling
  scheduled_date date not null,
  scheduled_time time not null,
  duration_minutes int default 60,
  -- Status
  status tour_status not null default 'requested',
  status_updated_at timestamptz default now(),
  -- Confirmation
  confirmed_by_provider boolean default false,
  confirmed_at timestamptz,
  -- Rescheduling
  rescheduled_from timestamptz,
  reschedule_reason text,
  -- Cancellation
  cancellation_reason text,
  -- Reminders
  reminder_24h_sent boolean default false,
  reminder_2h_sent boolean default false,
  -- Feedback
  parent_rating int check (parent_rating between 1 and 5),
  parent_liked boolean,
  parent_feedback text,
  feedback_submitted_at timestamptz,
  would_enroll boolean,
  -- Notes
  admin_notes text,
  provider_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_tours_date on tours(scheduled_date);
create index idx_tours_provider on tours(provider_id, status);

-- ============================================================
-- ENROLLMENTS
-- ============================================================

create table enrollments (
  id uuid primary key default uuid_generate_v4(),
  inquiry_id uuid not null references parent_inquiries(id),
  provider_id uuid not null references providers(id),
  lead_id uuid references leads(id),
  tour_id uuid references tours(id),
  parent_id uuid references profiles(id),
  -- Enrollment details
  child_name text,
  enrollment_date date not null,
  start_date date,
  agreed_tuition_monthly numeric(10,2),
  schedule_type schedule_type,
  -- Verification
  confirmed_by_provider boolean default false,
  provider_confirmed_at timestamptz,
  verified_by_admin boolean default false,
  admin_verified_at timestamptz,
  verified_by uuid references profiles(id),
  -- Cancellation
  is_cancelled boolean default false,
  cancelled_at timestamptz,
  cancellation_reason text,
  -- Notes
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- REFERRAL FEES & INVOICES
-- ============================================================

create table invoices (
  id uuid primary key default uuid_generate_v4(),
  invoice_number text unique not null,
  enrollment_id uuid not null references enrollments(id),
  provider_id uuid not null references providers(id),
  -- Amounts
  fee_type fee_type not null,
  fee_calculation_basis text, -- human-readable explanation
  subtotal numeric(10,2) not null,
  tax numeric(10,2) default 0,
  total numeric(10,2) not null,
  -- Status
  status invoice_status not null default 'draft',
  -- Dates
  issue_date date not null default current_date,
  due_date date not null,
  paid_date date,
  -- Payment
  payment_method text,
  payment_reference text,
  -- Notes
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_invoices_provider on invoices(provider_id, status);

-- ============================================================
-- COMMUNICATIONS LOG
-- ============================================================

create table communications (
  id uuid primary key default uuid_generate_v4(),
  -- Polymorphic reference
  inquiry_id uuid references parent_inquiries(id),
  provider_id uuid references providers(id),
  lead_id uuid references leads(id),
  tour_id uuid references tours(id),
  -- Details
  direction text not null check (direction in ('inbound', 'outbound')),
  channel text not null check (channel in ('email', 'phone', 'sms', 'in_app', 'note')),
  subject text,
  body text,
  -- Who
  from_user_id uuid references profiles(id),
  to_contact text, -- email or phone
  -- Status
  delivered boolean,
  read_at timestamptz,
  -- Metadata
  created_at timestamptz not null default now()
);

-- ============================================================
-- FOLLOW-UP TASKS
-- ============================================================

create table followup_tasks (
  id uuid primary key default uuid_generate_v4(),
  -- Reference
  inquiry_id uuid references parent_inquiries(id),
  lead_id uuid references leads(id),
  tour_id uuid references tours(id),
  provider_id uuid references providers(id),
  -- Task
  title text not null,
  description text,
  due_date date not null,
  priority text default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  -- Assignment
  assigned_to uuid references profiles(id),
  -- Status
  is_completed boolean default false,
  completed_at timestamptz,
  completed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create index idx_followup_due on followup_tasks(due_date, is_completed);

-- ============================================================
-- PARENT FAVORITES
-- ============================================================

create table parent_favorites (
  id uuid primary key default uuid_generate_v4(),
  parent_id uuid not null references profiles(id) on delete cascade,
  provider_id uuid not null references providers(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(parent_id, provider_id)
);

-- ============================================================
-- PROVIDER TOUR AVAILABILITY
-- ============================================================

create table tour_availability (
  id uuid primary key default uuid_generate_v4(),
  provider_id uuid not null references providers(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6), -- 0=Sun
  start_time time not null,
  end_time time not null,
  max_tours_per_slot int default 1,
  is_active boolean default true
);

-- ============================================================
-- AUDIT LOG
-- ============================================================

create table audit_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

create index idx_audit_entity on audit_log(entity_type, entity_id);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

alter table profiles enable row level security;
alter table parent_inquiries enable row level security;
alter table providers enable row level security;
alter table matches enable row level security;
alter table leads enable row level security;
alter table tours enable row level security;
alter table enrollments enable row level security;
alter table invoices enable row level security;
alter table communications enable row level security;
alter table followup_tasks enable row level security;
alter table parent_favorites enable row level security;
alter table tour_availability enable row level security;

-- Profiles: users can read their own, admins can read all
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Admins can view all profiles"
  on profiles for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Parent inquiries: parents see their own, admins see all
create policy "Parents can view own inquiries"
  on parent_inquiries for select using (parent_id = auth.uid());

create policy "Admins can manage all inquiries"
  on parent_inquiries for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Providers: public read for active/approved, owners can edit their own
create policy "Anyone can view active providers"
  on providers for select using (is_active = true and is_approved = true);

create policy "Owners can view own provider"
  on providers for select using (owner_id = auth.uid());

create policy "Owners can update own provider"
  on providers for update using (owner_id = auth.uid());

create policy "Admins can manage all providers"
  on providers for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Leads: providers see their own leads, admins see all
create policy "Providers can view own leads"
  on leads for select using (
    provider_id in (select id from providers where owner_id = auth.uid())
  );

create policy "Admins can manage all leads"
  on leads for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Tours: parents and providers can view their own
create policy "Parents can view own tours"
  on tours for select using (parent_id = auth.uid());

create policy "Providers can view own tours"
  on tours for select using (
    provider_id in (select id from providers where owner_id = auth.uid())
  );

create policy "Admins can manage all tours"
  on tours for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Invoices: providers see their own
create policy "Providers can view own invoices"
  on invoices for select using (
    provider_id in (select id from providers where owner_id = auth.uid())
  );

create policy "Admins can manage all invoices"
  on invoices for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- Favorites: parents manage their own
create policy "Parents can manage own favorites"
  on parent_favorites for all using (parent_id = auth.uid());

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update updated_at timestamps
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated before update on profiles
  for each row execute function update_updated_at();
create trigger trg_inquiries_updated before update on parent_inquiries
  for each row execute function update_updated_at();
create trigger trg_providers_updated before update on providers
  for each row execute function update_updated_at();
create trigger trg_leads_updated before update on leads
  for each row execute function update_updated_at();
create trigger trg_tours_updated before update on tours
  for each row execute function update_updated_at();
create trigger trg_enrollments_updated before update on enrollments
  for each row execute function update_updated_at();
create trigger trg_invoices_updated before update on invoices
  for each row execute function update_updated_at();

-- Generate invoice number
create or replace function generate_invoice_number()
returns trigger as $$
begin
  if new.invoice_number is null then
    new.invoice_number := 'CP-INV-' || to_char(now(), 'YYYYMM') || '-' ||
      lpad(nextval('invoice_seq')::text, 4, '0');
  end if;
  return new;
end;
$$ language plpgsql;

create sequence if not exists invoice_seq start 1;
create trigger trg_invoice_number before insert on invoices
  for each row execute function generate_invoice_number();

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, role, full_name, email)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'parent'),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
