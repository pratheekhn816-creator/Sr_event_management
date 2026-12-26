-- Add a preferred local event time without changing existing enquiry records.
alter table public.event_inquiries
  add column if not exists event_time time;

create or replace function public.submit_enquiry(p jsonb, p_ip_hash text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_ref text;
begin
  perform pg_advisory_xact_lock(hashtext(p_ip_hash));
  perform pg_advisory_xact_lock(hashtext(p->>'phone'));
  if (select count(*) from public.event_inquiries
        where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.event_inquiries
        where phone = p->>'phone' and created_at > now() - interval '1 day') >= 3
  then
    raise exception 'RATE_LIMIT';
  end if;
  insert into public.event_inquiries
    (full_name, phone, email, service_id, category, event_date, event_time, location, requirements, budget_range, message, ip_hash)
  values
    (p->>'full_name', p->>'phone', nullif(p->>'email',''),
     (select id from public.services where slug = p->>'service_slug'),
     p->>'category', (p->>'event_date')::date, nullif(p->>'event_time','')::time,
     p->>'location', p->>'requirements', p->>'budget_range', nullif(p->>'message',''), p_ip_hash)
  returning reference into v_ref;
  return v_ref;
end $$;

revoke execute on function public.submit_enquiry(jsonb,text) from public, anon, authenticated;
grant execute on function public.submit_enquiry(jsonb,text) to service_role;