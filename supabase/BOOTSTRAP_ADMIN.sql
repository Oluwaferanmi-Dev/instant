-- Run once from the Supabase SQL Editor after the first Instant user has signed up.
-- Replace the email with the exact email address of the account that should own Instant admin.
select private.bootstrap_first_admin('replace-with-your-admin-email@example.com');
