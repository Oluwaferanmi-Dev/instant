-- Enforce booking eligibility and authoritative service pricing in PostgreSQL.
create or replace function public.validate_booking_request()
returns trigger language plpgsql set search_path=''
as $$
declare service_provider uuid;service_price numeric(12,2);
begin
 if new.scheduled_date<=now() then raise exception 'Choose a future date and time';end if;
 if not exists(select 1 from public.profiles p where p.id=new.customer_id and p.role='customer' and p.is_active=true) then raise exception 'Only active customer accounts can request bookings';end if;
 select s.provider_id,s.price into service_provider,service_price from public.provider_services s join public.profiles p on p.id=s.provider_id and p.role='provider' and p.is_active=true where s.id=new.service_id and s.is_active=true;
 if service_provider is null then raise exception 'This service is no longer available';end if;
 if service_provider<>new.provider_id then raise exception 'The selected service does not belong to this provider';end if;
 new.total_price:=service_price;new.status:='pending';return new;
end $$;
drop trigger if exists bookings_validate_request on public.bookings;
create trigger bookings_validate_request before insert on public.bookings for each row execute function public.validate_booking_request();
drop policy if exists bookings_customer_insert on public.bookings;
create policy bookings_customer_insert on public.bookings for insert to authenticated
with check(customer_id=(select auth.uid()) and status='pending'
 and exists(select 1 from public.profiles c where c.id=(select auth.uid()) and c.role='customer' and c.is_active=true)
 and exists(select 1 from public.profiles p where p.id=provider_id and p.role='provider' and p.is_active=true)
 and service_id is not null
 and exists(select 1 from public.provider_services s where s.id=service_id and s.provider_id=provider_id and s.is_active=true));
