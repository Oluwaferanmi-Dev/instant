-- Provider-local availability enforcement and booking-related notifications.
alter table public.profiles add column if not exists timezone text not null default 'Africa/Lagos';
grant select(timezone) on public.profiles to anon,authenticated;

create or replace function public.validate_booking_availability()
returns trigger language plpgsql set search_path=''
as $$
declare provider_tz text; local_slot timestamp; slot_day integer; slot_time time; has_schedule boolean;
begin
 select coalesce(timezone,'Africa/Lagos') into provider_tz from public.profiles where id=new.provider_id;
 local_slot:=new.scheduled_date at time zone provider_tz;
 slot_day:=extract(dow from local_slot)::integer;
 slot_time:=local_slot::time;
 select exists(select 1 from public.provider_availability where provider_id=new.provider_id and is_available=true) into has_schedule;
 if has_schedule and not exists(select 1 from public.provider_availability a where a.provider_id=new.provider_id and a.weekday=slot_day and a.is_available=true and slot_time>=a.start_time and slot_time<a.end_time)
 then raise exception 'The provider is not available at the selected time. Choose an available time from their schedule.';end if;
 return new;
end $$;
drop trigger if exists bookings_validate_availability on public.bookings;
create trigger bookings_validate_availability before insert on public.bookings for each row execute function public.validate_booking_availability();

create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path=''
as $$ begin insert into public.notifications(user_id,title,body,type,data) values(new.receiver_id,'New message',left(new.content,140),'message',jsonb_build_object('booking_id',new.booking_id,'message_id',new.id));return new;end $$;
revoke all on function public.notify_new_message() from public,anon,authenticated;
drop trigger if exists messages_notify_receiver on public.messages;
create trigger messages_notify_receiver after insert on public.messages for each row execute function public.notify_new_message();

create or replace function public.notify_new_review()
returns trigger language plpgsql security definer set search_path=''
as $$ begin insert into public.notifications(user_id,title,body,type,data) values(new.provider_id,'New customer review','A customer left you a '||new.rating||'-star review.','review',jsonb_build_object('review_id',new.id,'booking_id',new.booking_id));return new;end $$;
revoke all on function public.notify_new_review() from public,anon,authenticated;
drop trigger if exists reviews_notify_provider on public.reviews;
create trigger reviews_notify_provider after insert on public.reviews for each row execute function public.notify_new_review();

do $$ begin
 alter table public.profiles add constraint profiles_timezone_valid check(timezone in ('Africa/Lagos','UTC','Europe/London','America/New_York'));
exception when duplicate_object then null; end $$;
grant update(timezone) on public.profiles to authenticated;
