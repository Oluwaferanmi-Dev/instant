-- Instant MVP v1 database baseline
-- Apply to the dedicated INSTANT Supabase project only.
create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text unique, role text not null default 'customer' check(role in ('customer','provider','admin')),
 full_name text, avatar_url text, phone text, bio text, category text,
 rating numeric(3,2) not null default 0 check(rating between 0 and 5),
 review_count integer not null default 0 check(review_count>=0),
 hourly_rate numeric(12,2) check(hourly_rate is null or hourly_rate>=0),
 coverage_area text, verified boolean not null default false, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.profile_contacts(
 user_id uuid primary key references auth.users(id) on delete cascade,email text,phone text,updated_at timestamptz not null default now()
);
create table if not exists public.provider_services(
 id uuid primary key default gen_random_uuid(),provider_id uuid not null references public.profiles(id) on delete cascade,
 title text not null check(length(trim(title)) between 2 and 120),description text,
 price numeric(12,2) not null check(price>=0),duration text,category text not null,is_active boolean not null default true,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.provider_availability(
 id uuid primary key default gen_random_uuid(),provider_id uuid not null references public.profiles(id) on delete cascade,
 weekday smallint not null check(weekday between 0 and 6),start_time time not null,end_time time not null,
 is_available boolean not null default true,created_at timestamptz not null default now(),
 check(end_time>start_time),unique(provider_id,weekday,start_time)
);
create table if not exists public.bookings(
 id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.profiles(id) on delete restrict,
 provider_id uuid not null references public.profiles(id) on delete restrict,
 service_id uuid references public.provider_services(id) on delete set null,
 status text not null default 'pending' check(status in ('pending','accepted','declined','in_progress','completed','cancelled')),
 scheduled_date timestamptz not null,total_price numeric(12,2) not null check(total_price>=0),address text not null,
 notes text,cancellation_reason text,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 check(customer_id<>provider_id)
);
create table if not exists public.messages(
 id uuid primary key default gen_random_uuid(),booking_id uuid not null references public.bookings(id) on delete cascade,
 sender_id uuid not null references public.profiles(id) on delete cascade,receiver_id uuid not null references public.profiles(id) on delete cascade,
 content text not null check(length(trim(content)) between 1 and 5000),created_at timestamptz not null default now(),check(sender_id<>receiver_id)
);
create table if not exists public.reviews(
 id uuid primary key default gen_random_uuid(),booking_id uuid not null unique references public.bookings(id) on delete cascade,
 customer_id uuid not null references public.profiles(id) on delete cascade,provider_id uuid not null references public.profiles(id) on delete cascade,
 rating integer not null check(rating between 1 and 5),comment text check(comment is null or length(comment)<=2000),created_at timestamptz not null default now()
);
create table if not exists public.notifications(
 id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,
 title text not null,body text not null,type text not null default 'general',data jsonb not null default '{}'::jsonb,
 read_at timestamptz,created_at timestamptz not null default now()
);
create table if not exists public.provider_verifications(
 id uuid primary key default gen_random_uuid(),provider_id uuid not null references public.profiles(id) on delete cascade,
 document_type text not null,document_url text not null,status text not null default 'pending' check(status in ('pending','approved','rejected')),
 reviewer_id uuid references public.profiles(id) on delete set null,reviewer_note text,reviewed_at timestamptz,created_at timestamptz not null default now()
);
create table if not exists public.booking_events(
 id uuid primary key default gen_random_uuid(),booking_id uuid not null references public.bookings(id) on delete cascade,
 actor_id uuid references public.profiles(id) on delete set null,from_status text,to_status text not null,note text,created_at timestamptz not null default now()
);
create table if not exists public.reports(
 id uuid primary key default gen_random_uuid(),reporter_id uuid not null references public.profiles(id) on delete cascade,
 reported_user_id uuid references public.profiles(id) on delete set null,booking_id uuid references public.bookings(id) on delete set null,
 reason text not null,details text,status text not null default 'open' check(status in ('open','investigating','resolved','dismissed')),
 admin_note text,resolved_by uuid references public.profiles(id) on delete set null,resolved_at timestamptz,created_at timestamptz not null default now()
);
create table if not exists public.waitlist(
 id uuid primary key default gen_random_uuid(),email text unique not null,role text not null default 'customer' check(role in ('customer','provider')),created_at timestamptz not null default now()
);

create index if not exists profiles_provider_directory_idx on public.profiles(role,is_active,verified,category);
create index if not exists services_provider_active_idx on public.provider_services(provider_id,is_active);
create index if not exists services_category_idx on public.provider_services(category);
create index if not exists bookings_customer_date_idx on public.bookings(customer_id,scheduled_date desc);
create index if not exists bookings_provider_date_idx on public.bookings(provider_id,scheduled_date desc);
create index if not exists messages_booking_created_idx on public.messages(booking_id,created_at);
create index if not exists messages_sender_idx on public.messages(sender_id);
create index if not exists messages_receiver_idx on public.messages(receiver_id);
create index if not exists notifications_user_unread_idx on public.notifications(user_id,created_at desc) where read_at is null;
create index if not exists verification_status_idx on public.provider_verifications(status,created_at);
create index if not exists reports_status_idx on public.reports(status,created_at);
create index if not exists booking_events_booking_idx on public.booking_events(booking_id);
create index if not exists reports_reporter_idx on public.reports(reporter_id);
create index if not exists reports_reported_user_idx on public.reports(reported_user_id);
create index if not exists reports_resolved_by_idx on public.reports(resolved_by);
create index if not exists verifications_reviewer_idx on public.provider_verifications(reviewer_id);
create index if not exists reviews_customer_idx on public.reviews(customer_id);
create index if not exists reviews_provider_idx on public.reviews(provider_id);
create index if not exists bookings_service_idx on public.bookings(service_id);

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now();return new;end $$;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists services_set_updated_at on public.provider_services;
create trigger services_set_updated_at before update on public.provider_services for each row execute function public.set_updated_at();
drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings for each row execute function public.set_updated_at();

create or replace function private.is_instant_admin() returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin' and p.is_active=true) $$;
revoke all on function private.is_instant_admin() from public;
grant execute on function private.is_instant_admin() to anon,authenticated;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=''
as $$
declare requested_role text;
begin
 requested_role:=coalesce(new.raw_user_meta_data->>'role','customer');
 if requested_role not in ('customer','provider') then requested_role:='customer';end if;
 insert into public.profiles(id,email,role,full_name,avatar_url) values(new.id,new.email,requested_role,nullif(new.raw_user_meta_data->>'full_name',''),nullif(new.raw_user_meta_data->>'avatar_url','')) on conflict(id) do update set email=excluded.email;
 insert into public.profile_contacts(user_id,email,phone) values(new.id,new.email,new.phone) on conflict(user_id) do update set email=excluded.email,phone=excluded.phone;
 return new;
end $$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created_instant on auth.users;
create trigger on_auth_user_created_instant after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.sync_profile_contacts() returns trigger language plpgsql security definer set search_path=''
as $$ begin insert into public.profile_contacts(user_id,email,phone,updated_at) values(new.id,new.email,new.phone,now()) on conflict(user_id) do update set email=excluded.email,phone=excluded.phone,updated_at=now();return new;end $$;
revoke all on function public.sync_profile_contacts() from public,anon,authenticated;
drop trigger if exists on_auth_user_contacts_updated on auth.users;
create trigger on_auth_user_contacts_updated after update of email,phone on auth.users for each row execute function public.sync_profile_contacts();

create or replace function public.protect_profile_privileges() returns trigger language plpgsql set search_path=''
as $$ begin if (new.role is distinct from old.role or new.verified is distinct from old.verified or new.is_active is distinct from old.is_active) and not private.is_instant_admin() then raise exception 'Only an administrator can change role, verification, or account status';end if;return new;end $$;
drop trigger if exists profiles_protect_privileges on public.profiles;
create trigger profiles_protect_privileges before update on public.profiles for each row execute function public.protect_profile_privileges();

create or replace function public.enforce_booking_transition() returns trigger language plpgsql set search_path=''
as $$
declare actor uuid:=auth.uid();allowed boolean:=false;
begin
 if new.status is not distinct from old.status then return new;end if;
 if actor is null or (actor not in(old.customer_id,old.provider_id) and not private.is_instant_admin()) then raise exception 'Not allowed to change this booking';end if;
 if new.customer_id is distinct from old.customer_id or new.provider_id is distinct from old.provider_id or new.service_id is distinct from old.service_id or new.total_price is distinct from old.total_price or new.scheduled_date is distinct from old.scheduled_date or new.address is distinct from old.address then raise exception 'Booking details cannot be changed after creation';end if;
 if new.status='cancelled' then allowed:=old.status in('pending','accepted');
 elsif new.status='declined' then allowed:=old.status='pending' and (actor=old.provider_id or private.is_instant_admin());
 elsif new.status='accepted' then allowed:=old.status='pending' and (actor=old.provider_id or private.is_instant_admin());
 elsif new.status='in_progress' then allowed:=old.status='accepted' and (actor=old.provider_id or private.is_instant_admin());
 elsif new.status='completed' then allowed:=old.status='in_progress' and (actor=old.provider_id or private.is_instant_admin());end if;
 if not allowed then raise exception 'Invalid booking status transition';end if;return new;
end $$;
drop trigger if exists bookings_enforce_transition on public.bookings;
create trigger bookings_enforce_transition before update on public.bookings for each row execute function public.enforce_booking_transition();

create or replace function public.log_booking_status_change() returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.booking_events(booking_id,actor_id,from_status,to_status,note) values(new.id,auth.uid(),old.status,new.status,nullif(new.cancellation_reason,''));
 insert into public.notifications(user_id,title,body,type,data) values(case when auth.uid()=new.provider_id then new.customer_id else new.provider_id end,'Booking update','Your booking status is now '||replace(new.status,'_',' '),'booking',jsonb_build_object('booking_id',new.id,'status',new.status));
 return new;
end $$;
revoke all on function public.log_booking_status_change() from public,anon,authenticated;
drop trigger if exists bookings_log_status_change on public.bookings;
create trigger bookings_log_status_change after update of status on public.bookings for each row when(old.status is distinct from new.status) execute function public.log_booking_status_change();

create or replace function public.transition_booking(p_booking_id uuid,p_new_status text,p_note text default null)
returns public.bookings language plpgsql set search_path=''
as $$
declare b public.bookings;actor uuid:=auth.uid();
begin
 if actor is null then raise exception 'Authentication required';end if;
 select * into b from public.bookings where id=p_booking_id for update;
 if not found then raise exception 'Booking not found';end if;
 if actor not in(b.customer_id,b.provider_id) and not private.is_instant_admin() then raise exception 'Not allowed';end if;
 update public.bookings set status=p_new_status,cancellation_reason=case when p_new_status='cancelled' then nullif(p_note,'') else cancellation_reason end where id=p_booking_id returning * into b;
 return b;
end $$;
revoke all on function public.transition_booking(uuid,text,text) from public,anon;
grant execute on function public.transition_booking(uuid,text,text) to authenticated;

create or replace function public.refresh_provider_rating() returns trigger language plpgsql security definer set search_path=''
as $$
declare target_provider uuid;
begin target_provider:=case when tg_op='DELETE' then old.provider_id else new.provider_id end;
 update public.profiles p set rating=coalesce((select round(avg(r.rating)::numeric,2) from public.reviews r where r.provider_id=target_provider),0),review_count=(select count(*) from public.reviews r where r.provider_id=target_provider) where p.id=target_provider;
 if tg_op='DELETE' then return old;else return new;end if;
end $$;
revoke all on function public.refresh_provider_rating() from public,anon,authenticated;
drop trigger if exists reviews_refresh_provider_rating on public.reviews;
create trigger reviews_refresh_provider_rating after insert or update or delete on public.reviews for each row execute function public.refresh_provider_rating();

create or replace function private.admin_review_provider(p_verification_id uuid,p_status text,p_note text default null)
returns void language plpgsql security definer set search_path=''
as $$
declare v_provider uuid;
begin
 if not private.is_instant_admin() then raise exception 'Administrator access required';end if;
 if p_status not in('approved','rejected') then raise exception 'Invalid review status';end if;
 select provider_id into v_provider from public.provider_verifications where id=p_verification_id for update;
 if v_provider is null then raise exception 'Verification not found';end if;
 update public.provider_verifications set status=p_status,reviewer_id=auth.uid(),reviewer_note=nullif(p_note,''),reviewed_at=now() where id=p_verification_id;
 update public.profiles set verified=(p_status='approved') where id=v_provider;
 insert into public.notifications(user_id,title,body,type,data) values(v_provider,'Verification update',case when p_status='approved' then 'Your provider profile has been verified.' else 'Your verification was not approved. Please review the admin note.' end,'verification',jsonb_build_object('status',p_status));
end $$;
revoke all on function private.admin_review_provider(uuid,text,text) from public,anon;
grant execute on function private.admin_review_provider(uuid,text,text) to authenticated;
create or replace function private.admin_set_user_active(p_user_id uuid,p_active boolean)
returns void language plpgsql security definer set search_path=''
as $$ begin if not private.is_instant_admin() then raise exception 'Administrator access required';end if;if p_user_id=auth.uid() and not p_active then raise exception 'You cannot suspend your own admin account';end if;update public.profiles set is_active=p_active where id=p_user_id;if not found then raise exception 'User not found';end if;end $$;
revoke all on function private.admin_set_user_active(uuid,boolean) from public,anon;
grant execute on function private.admin_set_user_active(uuid,boolean) to authenticated;
create or replace function public.admin_review_provider(p_verification_id uuid,p_status text,p_note text default null)
returns void language sql security invoker set search_path='' as $$ select private.admin_review_provider(p_verification_id,p_status,p_note) $$;
revoke all on function public.admin_review_provider(uuid,text,text) from public,anon;
grant execute on function public.admin_review_provider(uuid,text,text) to authenticated;
create or replace function public.admin_set_user_active(p_user_id uuid,p_active boolean)
returns void language sql security invoker set search_path='' as $$ select private.admin_set_user_active(p_user_id,p_active) $$;
revoke all on function public.admin_set_user_active(uuid,boolean) from public,anon;
grant execute on function public.admin_set_user_active(uuid,boolean) to authenticated;

alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;
alter table public.provider_services enable row level security;
alter table public.provider_availability enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.provider_verifications enable row level security;
alter table public.booking_events enable row level security;
alter table public.reports enable row level security;
alter table public.waitlist enable row level security;

drop policy if exists profiles_directory_read on public.profiles;
create policy profiles_directory_read on public.profiles for select to anon,authenticated using((role='provider' and is_active=true) or id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists profiles_owner_update on public.profiles;
create policy profiles_owner_update on public.profiles for update to authenticated using(id=(select auth.uid()) or private.is_instant_admin()) with check(id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists profiles_admin_insert on public.profiles;
create policy profiles_admin_insert on public.profiles for insert to authenticated with check(private.is_instant_admin());
revoke all on public.profiles from anon,authenticated;
grant select(id,role,full_name,avatar_url,bio,category,rating,review_count,hourly_rate,coverage_area,verified,is_active,created_at) on public.profiles to anon,authenticated;
grant update(full_name,avatar_url,bio,category,hourly_rate,coverage_area) on public.profiles to authenticated;
grant insert on public.profiles to authenticated;

drop policy if exists profile_contacts_owner_read on public.profile_contacts;
create policy profile_contacts_owner_read on public.profile_contacts for select to authenticated using(user_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists profile_contacts_owner_insert on public.profile_contacts;
create policy profile_contacts_owner_insert on public.profile_contacts for insert to authenticated with check(user_id=(select auth.uid()));
drop policy if exists profile_contacts_owner_update on public.profile_contacts;
create policy profile_contacts_owner_update on public.profile_contacts for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select,insert,update on public.profile_contacts to authenticated;

drop policy if exists services_public_read on public.provider_services;
create policy services_public_read on public.provider_services for select to anon,authenticated using(is_active=true or provider_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists services_owner_insert on public.provider_services;
create policy services_owner_insert on public.provider_services for insert to authenticated with check(provider_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='provider' and p.is_active));
drop policy if exists services_owner_update on public.provider_services;
create policy services_owner_update on public.provider_services for update to authenticated using(provider_id=(select auth.uid()) or private.is_instant_admin()) with check((provider_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='provider')) or private.is_instant_admin());
drop policy if exists services_owner_delete on public.provider_services;
create policy services_owner_delete on public.provider_services for delete to authenticated using(provider_id=(select auth.uid()) or private.is_instant_admin());
grant select on public.provider_services to anon,authenticated;
grant insert,update,delete on public.provider_services to authenticated;

drop policy if exists availability_read on public.provider_availability;
create policy availability_read on public.provider_availability for select to anon,authenticated using(exists(select 1 from public.profiles p where p.id=provider_id and p.is_active) or provider_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists availability_owner_insert on public.provider_availability;
create policy availability_owner_insert on public.provider_availability for insert to authenticated with check(provider_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='provider'));
drop policy if exists availability_owner_update on public.provider_availability;
create policy availability_owner_update on public.provider_availability for update to authenticated using(provider_id=(select auth.uid()) or private.is_instant_admin()) with check(provider_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists availability_owner_delete on public.provider_availability;
create policy availability_owner_delete on public.provider_availability for delete to authenticated using(provider_id=(select auth.uid()) or private.is_instant_admin());
grant select on public.provider_availability to anon,authenticated;
grant insert,update,delete on public.provider_availability to authenticated;

drop policy if exists bookings_participant_read on public.bookings;
create policy bookings_participant_read on public.bookings for select to authenticated using(customer_id=(select auth.uid()) or provider_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists bookings_customer_insert on public.bookings;
create policy bookings_customer_insert on public.bookings for insert to authenticated with check(customer_id=(select auth.uid()) and status='pending' and exists(select 1 from public.profiles p where p.id=provider_id and p.role='provider' and p.is_active) and (service_id is null or exists(select 1 from public.provider_services s where s.id=service_id and s.provider_id=provider_id and s.is_active)));
drop policy if exists bookings_participant_update on public.bookings;
create policy bookings_participant_update on public.bookings for update to authenticated using(customer_id=(select auth.uid()) or provider_id=(select auth.uid()) or private.is_instant_admin()) with check(customer_id=(select auth.uid()) or provider_id=(select auth.uid()) or private.is_instant_admin());
grant select,insert on public.bookings to authenticated;
grant update(status,cancellation_reason) on public.bookings to authenticated;

drop policy if exists messages_participant_read on public.messages;
create policy messages_participant_read on public.messages for select to authenticated using(sender_id=(select auth.uid()) or receiver_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists messages_participant_insert on public.messages;
create policy messages_participant_insert on public.messages for insert to authenticated with check(sender_id=(select auth.uid()) and exists(select 1 from public.bookings b where b.id=booking_id and b.status in('pending','accepted','in_progress') and ((b.customer_id=(select auth.uid()) and b.provider_id=receiver_id) or (b.provider_id=(select auth.uid()) and b.customer_id=receiver_id))));
grant select,insert on public.messages to authenticated;

drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews for select to anon,authenticated using(true);
drop policy if exists reviews_completed_booking_insert on public.reviews;
create policy reviews_completed_booking_insert on public.reviews for insert to authenticated with check(customer_id=(select auth.uid()) and exists(select 1 from public.bookings b where b.id=booking_id and b.customer_id=(select auth.uid()) and b.provider_id=provider_id and b.status='completed'));
grant select on public.reviews to anon,authenticated;
grant insert on public.reviews to authenticated;

drop policy if exists notifications_owner_read on public.notifications;
create policy notifications_owner_read on public.notifications for select to authenticated using(user_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists notifications_owner_update on public.notifications;
create policy notifications_owner_update on public.notifications for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select,update on public.notifications to authenticated;

drop policy if exists verifications_owner_read on public.provider_verifications;
create policy verifications_owner_read on public.provider_verifications for select to authenticated using(provider_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists verifications_owner_insert on public.provider_verifications;
create policy verifications_owner_insert on public.provider_verifications for insert to authenticated with check(provider_id=(select auth.uid()) and status='pending' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='provider'));
drop policy if exists verifications_admin_update on public.provider_verifications;
create policy verifications_admin_update on public.provider_verifications for update to authenticated using(private.is_instant_admin()) with check(private.is_instant_admin());
grant select,insert,update on public.provider_verifications to authenticated;

drop policy if exists booking_events_participant_read on public.booking_events;
create policy booking_events_participant_read on public.booking_events for select to authenticated using(private.is_instant_admin() or exists(select 1 from public.bookings b where b.id=booking_id and (b.customer_id=(select auth.uid()) or b.provider_id=(select auth.uid()))));
grant select on public.booking_events to authenticated;

drop policy if exists reports_owner_insert on public.reports;
create policy reports_owner_insert on public.reports for insert to authenticated with check(reporter_id=(select auth.uid()));
drop policy if exists reports_owner_read on public.reports;
create policy reports_owner_read on public.reports for select to authenticated using(reporter_id=(select auth.uid()) or private.is_instant_admin());
drop policy if exists reports_admin_update on public.reports;
create policy reports_admin_update on public.reports for update to authenticated using(private.is_instant_admin()) with check(private.is_instant_admin());
grant select,insert,update on public.reports to authenticated;

drop policy if exists waitlist_public_insert on public.waitlist;
create policy waitlist_public_insert on public.waitlist for insert to anon,authenticated with check(true);
drop policy if exists waitlist_owner_read on public.waitlist;
create policy waitlist_owner_read on public.waitlist for select to authenticated using(private.is_instant_admin());
grant insert,select on public.waitlist to anon,authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('provider-documents','provider-documents',false,10485760,array['application/pdf','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['application/pdf','image/jpeg','image/png'];
drop policy if exists instant_provider_document_upload on storage.objects;
create policy instant_provider_document_upload on storage.objects for insert to authenticated with check(bucket_id='provider-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists instant_provider_document_read on storage.objects;
create policy instant_provider_document_read on storage.objects for select to authenticated using(bucket_id='provider-documents' and ((storage.foldername(name))[1]=(select auth.uid())::text or private.is_instant_admin()));
drop policy if exists instant_provider_document_delete on storage.objects;
create policy instant_provider_document_delete on storage.objects for delete to authenticated using(bucket_id='provider-documents' and ((storage.foldername(name))[1]=(select auth.uid())::text or private.is_instant_admin()));

do $$ begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.notifications; exception when duplicate_object then null; when undefined_object then null; end $$;

-- Bootstrap the first administrator once, after that user has signed up.
create or replace function public.protect_profile_privileges()
returns trigger language plpgsql set search_path=''
as $$
begin
 if (new.role is distinct from old.role or new.verified is distinct from old.verified or new.is_active is distinct from old.is_active)
   and current_setting('app.instant_bootstrap',true) is distinct from 'true'
   and not private.is_instant_admin() then raise exception 'Only an administrator can change role, verification, or account status';end if;
 return new;
end $$;
create or replace function private.bootstrap_first_admin(p_email text)
returns void language plpgsql security definer set search_path=''
as $$
declare target_id uuid;
begin
 if exists(select 1 from public.profiles where role='admin') then raise exception 'An administrator is already configured';end if;
 select id into target_id from public.profiles where lower(email)=lower(trim(p_email)) and is_active=true;
 if target_id is null then raise exception 'No active Instant account found for that email. Sign up first.';end if;
 perform set_config('app.instant_bootstrap','true',true);
 update public.profiles set role='admin' where id=target_id;
end $$;
revoke all on function private.bootstrap_first_admin(text) from public,anon,authenticated;

-- Notify providers immediately when customers request a booking.
create or replace function public.log_new_booking()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.booking_events(booking_id,actor_id,from_status,to_status,note) values(new.id,new.customer_id,null,'pending','Booking request submitted');
 insert into public.notifications(user_id,title,body,type,data) values(new.provider_id,'New booking request','A customer has requested your service.','booking',jsonb_build_object('booking_id',new.id,'status','pending'));
 return new;
end $$;
revoke all on function public.log_new_booking() from public,anon,authenticated;
drop trigger if exists bookings_log_new_booking on public.bookings;
create trigger bookings_log_new_booking after insert on public.bookings for each row execute function public.log_new_booking();
drop policy if exists "Enable insert for anonymous users" on public.waitlist;
