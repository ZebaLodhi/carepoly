# Turning on accounts and the private concierge

The site has real sign-up/login, a private dashboard for parents (request
status, messages, their details), a private dashboard for daycares (their
details, openings, photos) and an admin queue. Before it works on
carepoly.vercel.app, do these one-time steps.

## 1. Run the database migration

In Supabase: **SQL Editor → New query**, paste the whole of
`supabase/migrations/001_accounts_marketplace.sql`, and run it.

- It assumes `supabase/schema.sql` was already applied (the original tables).
- It is safe to run more than once.
- If it stops with an error, your live database differs from
  `schema.sql`. Nothing after the error is applied; send the error
  message and it can be adjusted.

What it changes, in short:

| Change | Why |
| --- | --- |
| Admin check rewritten (`is_admin()`) | The old policy made Postgres fail with "infinite recursion" whenever a logged-in user read their profile, so logins could not work. |
| Sign-up can only create parent or daycare accounts | Before, anyone could sign up as an **admin**. |
| Users can't change their own role; daycares can't approve/verify themselves or edit referral terms | Prevents self-promotion. |
| Referral fees, admin notes etc. hidden from the public API | Row security alone exposed every column of approved daycares. |
| `parent_inquiries.provider_interest` column added | `/api/inquiries` already writes it; without it, inquiries are rejected. |
| New tables: `reviews`, `tour_requests`, `messages` | Parent tools. |
| `provider-photos` storage bucket | Daycare photo uploads. |

### 1b. Run migration 002 (parent requests)

Same way: paste `supabase/migrations/002_parent_requests.sql` into a new
query and run it. It stores the reference number parents are shown
(`CP-…`) and adds a private notes table for the team. Also safe to run
more than once. Until it is run, requests still save, but without the
reference number, and notes can't be saved.

New "Find childcare" requests appear at the top of **/admin/queue**
under **Parent requests**: search by name, email, ZIP or reference,
change the status (the parent's dashboard follows it) and keep
internal notes that parents never see.

### 1c. Run migration 003 (private concierge)

Paste `supabase/migrations/003_private_concierge.sql` into a new query and
run it. It removes public and cross-side access and makes the photo
folder private. Safe to run more than once.

## 2. Supabase Auth settings

**Authentication → URL Configuration**

- Site URL: `https://carepoly.vercel.app`
- Redirect URLs: add `https://carepoly.vercel.app/auth/callback`
  (add your preview domain's `/auth/callback` too if you test on previews)

**Authentication → Email**: keep "Confirm email" on. Accounts are only
linked to earlier daycare applications or guest inquiries once the email
is confirmed.

Supabase's built-in email sender is heavily rate-limited and meant for
testing. Before launch, set up your own SMTP provider under
**Authentication → Emails → SMTP Settings** (check Supabase's docs for
the current limits).

## 3. Vercel environment variables

Project → Settings → Environment Variables (Production, and Preview if wanted):

| Name | Value | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Probably already set |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key | Probably already set |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key | **Server-only. Never prefix with `NEXT_PUBLIC_`.** Needed for daycare dashboards, photo uploads, the admin queue, and saving inquiries/applications |
| `NEXT_PUBLIC_SITE_URL` | `https://carepoly.vercel.app` | Optional; used in email links |

Redeploy after changing variables.

## 4. Make yourself an admin

1. Sign up on the site as a parent and confirm your email.
2. In the SQL Editor run (with your email):

   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```

3. Log in again. You land on **/admin/queue**.

## 5. What visitors can and can't do

- **There is no public daycare directory.** `/search` and the old
  `/providers/...` pages redirect to the request form. Daycares can't be
  listed through the public API either.
- **Parents** send a request (`/find-childcare`). With an account they see
  their request status and reference, message the CarePoly team and
  update their own details. They never see daycare information.
- **Daycares** apply at `/partner`, then share their details, openings
  and photos from their dashboard. They never see parents, referrals or
  tours. Their photos are private: only they and admins can view them.
- Daycares that already applied: when they sign up as a daycare with the
  same email and confirm it, the listing is linked to their account.
- Parents who sent a request as a guest: same, by email.

## How the pieces fit (private concierge)

- Everything goes through the CarePoly team in **/admin/queue**: parent
  requests (status and private notes), parent messages, daycare
  applications, and approved daycares with their openings. Each daycare
  has a full details page with private photos.
- Introductions between families and daycares happen offline (phone or
  email), so neither side sees the other in the app.

## Not done yet

- The other admin pages (Overview, Parent CRM, Daycare CRM, Leads,
  Tours, Enrollments, Finances) still show sample data. They are
  admin-only.
- No email notifications when a request or message arrives. Admins need
  to check the queue.
- Times in the queue use the server's clock (UTC on Vercel).
