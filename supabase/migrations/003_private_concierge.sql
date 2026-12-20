-- ============================================================
-- Migration 003: private concierge
-- Parents and daycares each share their details with CarePoly only.
-- Daycares are no longer listed publicly, and neither side can see
-- the other. Run after 001 and 002. Safe to run more than once.
-- Tables and data are kept; only who can read them changes.
-- ============================================================

-- 1. Daycares: no public or parent access. Owners still see their own
--    listing ("Owners can view own provider"); admins see everything.
drop policy if exists "Anyone can view active providers" on providers;
revoke select on providers from anon;

-- 2. Daycares no longer see referrals or tours (matches happen offline).
drop policy if exists "Providers can view own leads" on leads;
drop policy if exists "Providers can view own tours" on tours;

-- 3. Parents no longer save, tour or review daycares through the site.
drop policy if exists "Parents can view own tours" on tours;
drop policy if exists "Parents can manage own favorites" on parent_favorites;
drop policy if exists "Parents can read own tour requests" on tour_requests;
drop policy if exists "Parents can create tour requests" on tour_requests;
drop policy if exists "Parents can cancel own tour requests" on tour_requests;
drop policy if exists "Anyone can read published reviews" on reviews;
drop policy if exists "Parents can read own reviews" on reviews;
drop policy if exists "Parents can submit reviews" on reviews;
drop policy if exists "Parents can delete own reviews" on reviews;

-- 4. Daycare photos become private. The app shows them through
--    short-lived signed links to the daycare itself and to admins.
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema = 'storage' and table_name = 'buckets') then
    update storage.buckets set public = false where id = 'provider-photos';
  end if;
end $$;
