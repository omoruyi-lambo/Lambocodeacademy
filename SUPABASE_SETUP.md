# Supabase setup

This project uses the Supabase browser client with the public URL/anon key and
the server client with the same public credentials. The service-role key is
reserved for trusted local/server jobs and is never imported by client code.

## 1. Configure environment

Copy `.env.local.example` to `.env.local` and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; do not commit it)
- `RESEND_API_KEY` only if using Resend with custom Supabase email SMTP

The repository ignores `.env` and `.env.local`.

## 2. Apply the database migrations

Run these in order from the Supabase SQL editor or with the Supabase CLI:

```text
supabase/migrations/001_profiles.sql
supabase/migrations/002_academy_schema.sql
supabase/migrations/003_admin_management.sql
supabase/migrations/004_student_portal.sql
supabase/migrations/005_flutterwave_payments.sql
```

Migration 002 creates the academy tables, indexes, seed departments and the
nine approved Coming Soon courses. It also enables RLS and adds policies for
students, instructors and admins. It does not create lessons, prices or fake
enrolments.

Migration 003 adds admin course-management status values, modules, curriculum
metadata, audit logs and private Storage buckets for future course assets.

Migration 004 adds student profile fields, private profile-avatar storage,
notifications and student-safe assignment submission policies.

Migration 005 adds pending orders, payments, payment events, currency support,
and ownership policies for payment history. It does not create fake payments or
enrolments.

## Flutterwave setup

Add these server/environment variables in local development and Vercel:

- `NEXT_PUBLIC_FLW_PUBLIC_KEY` (optional for hosted checkout)
- `FLW_SECRET_KEY` (server only)
- `FLW_SECRET_HASH` (server only; the same secret hash configured in Flutterwave Webhooks)
- `NEXT_PUBLIC_APP_URL`

Set the Flutterwave webhook URL to:

```text
https://your-domain.com/api/payments/webhook
```

Use Flutterwave test mode and test credentials first. The callback and webhook
both independently verify the transaction with Flutterwave, compare reference,
amount and currency, and only then create the enrolment. Repeated webhook
deliveries are idempotent.

## 3. Configure Auth URLs

In Supabase → Authentication → URL Configuration, add:

- Site URL: `http://localhost:3000` during local development
- Redirect URL: `https://lambocodeacademy.vercel.app/auth/callback`
- Redirect URL: `https://lambocodeacademy.vercel.app/auth/callback?next=/update-password`

For production, replace these with the deployed domain. The existing auth
flows use Supabase email confirmation and password recovery; no passwords are
stored by the application.

## 4. Create the first administrator

New signups are always assigned `student` by the database trigger. After the
first account is verified, promote it from a trusted terminal using the
service-role key:

```powershell
node scripts/promote-admin.mjs verified-user@example.com
```

The script looks up the user through the Supabase Admin API and updates the
profile server-side. It does not accept a role from the browser and does not
hardcode a password.

## 5. Development checks

```powershell
npm.cmd run lint
npm.cmd run build
```

Use a real Supabase project to test email confirmation, password recovery,
RLS, enrolment uniqueness and dashboard data. Without applied migrations the
catalogue intentionally shows an empty/error state rather than inventing
records.
