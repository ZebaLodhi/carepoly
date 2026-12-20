# Turning on accounts, real listings and parent tools

This branch adds real sign-up/login, daycare search from the database,
daycare self-service dashboards, parent tools (save, tour requests,
messages, reviews) and an admin queue. Before it works on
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

## 5. What changes for visitors

- **Search and daycare pages show only approved daycares from the
  database.** The four sample listings disappear once Supabase is
  connected. Approve applications in **/admin/queue** to publish them.
- Daycares that already applied: when they sign up as a daycare with the
  same email and confirm it, the listing is linked to their account.
- Parents who sent a request as a guest: same, by email.

## How the pieces fit (concierge model)

- Parents never contact daycares through the site directly. Tour requests
  and messages go to the CarePoly team in **/admin/queue**, so referrals
  stay attributable.
- Reviews are hidden until an admin publishes them.
- Daycares edit their own listing, openings and photos; approval and
  "CarePoly Verified" stay with admins.

## Not done yet

- The other admin pages (Overview, Parent CRM, Daycare CRM, Leads,
  Tours, Enrollments, Finances) still show sample data. They are now
  admin-only.
- No email notifications when a tour is requested or a message arrives.
  Admins need to check the queue.
- Search narrows by ZIP area (first three digits), not true distance.
- Messaging is parent ↔ CarePoly only; daycares can see referrals and
  tours but can't update lead status from their dashboard.
