-- Post-baseline security hardening for Instant MVP V1.
drop policy if exists services_public_read on public.provider_services;
create policy services_public_read on public.provider_services for select to anon,authenticated
using ((is_active=true and exists(select 1 from public.profiles p where p.id=provider_id and p.role='provider' and p.is_active=true))
  or provider_id=(select auth.uid()) or private.is_instant_admin());
revoke update on public.notifications from authenticated;
grant update(read_at) on public.notifications to authenticated;
alter table public.waitlist add column if not exists role text not null default 'customer';
alter table public.waitlist drop constraint if exists waitlist_role_check;
alter table public.waitlist add constraint waitlist_role_check check(role in ('customer','provider'));
