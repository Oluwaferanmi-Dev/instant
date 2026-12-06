-- Cover all remaining foreign keys with indexes for joins and cascading deletes.
create index if not exists booking_events_actor_id_idx on public.booking_events(actor_id);
create index if not exists booking_events_booking_id_idx on public.booking_events(booking_id);
create index if not exists bookings_service_id_idx on public.bookings(service_id);
create index if not exists messages_receiver_id_idx on public.messages(receiver_id);
create index if not exists messages_sender_id_idx on public.messages(sender_id);
create index if not exists provider_verifications_provider_id_idx on public.provider_verifications(provider_id);
create index if not exists provider_verifications_reviewer_id_idx on public.provider_verifications(reviewer_id);
create index if not exists reports_booking_id_idx on public.reports(booking_id);
create index if not exists reports_reported_user_id_idx on public.reports(reported_user_id);
create index if not exists reports_reporter_id_idx on public.reports(reporter_id);
create index if not exists reports_resolved_by_idx on public.reports(resolved_by);
create index if not exists reviews_customer_id_idx on public.reviews(customer_id);
create index if not exists reviews_provider_id_idx on public.reviews(provider_id);
