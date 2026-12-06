# Instant — MVP V1

Instant is a two-sided local-services marketplace connecting customers with independent service providers.

## Stack
- Next.js 16 / React 19 / TypeScript / Tailwind CSS 4
- Supabase Auth, PostgreSQL, Row Level Security, Storage and Realtime
- Vercel deployment

## Core V1 flows
- Customer and provider email/password sign-up and sign-in, with Google OAuth support when enabled in Supabase
- Role-protected customer, provider and admin workspaces
- Public service discovery and provider directory
- Provider service publishing, availability and private verification document uploads
- Customer booking requests and provider status workflow
- Booking-linked realtime messaging and in-app notifications
- Completed-booking-only reviews and provider rating aggregates
- Admin user suspension, verification review, booking oversight and complaint queue

## Payments
Instant V1 does not collect, escrow, split or guarantee payments. Customers arrange payment directly with providers. Do not describe a booking as paid by Instant.

## Database setup
1. Use the dedicated Supabase project INSTANT (wbusagndrewjmeahflsh). Do not use the YRDLY Supabase project.
2. Apply the migrations in order: 202612060001_instant_mvp_v1.sql, then 202612060002_security_hardening.sql, then 202612060003_availability_notifications.sql, then 202612060004_booking_integrity.sql, then 202612060005_foreign_key_indexes.sql.
3. Create the first admin only after that person has signed up. In Supabase SQL Editor, run the statement in supabase/BOOTSTRAP_ADMIN.sql after replacing the email placeholder.
4. Configure Supabase Auth email confirmation and Google OAuth provider settings if Google sign-in is required.
5. Confirm the provider-documents bucket is private. The migration creates it and applies per-user/admin Storage policies.

## Environment
Copy .env.example to .env.local and set the Instant Supabase URL and publishable/legacy anon key. Never use a Supabase service_role key in browser code.

The Vercel project instant has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY configured for production, preview and development.

## Local verification
Run npm ci, npm run lint and npm run build.

## Important launch checks
- Set the correct production and preview redirect URLs in Supabase Auth.
- Verify email templates and sender/domain configuration.
- Configure Google OAuth credentials and allowed callback URLs if used.
- Complete the first-admin bootstrap.
- Test signup, confirmation, login, provider onboarding, private document upload, booking, messaging, status changes, review and report flows using separate customer/provider/admin accounts.
- Review privacy policy and terms for the actual operator, jurisdiction and retention rules before public launch.
