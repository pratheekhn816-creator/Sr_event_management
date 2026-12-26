\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
update public.profiles set role='admin' where id='00000000-0000-0000-0000-00000000000a';
update public.services set is_published=false where slug='haldi';

create schema t;
create function t.denied(q text, label text) returns void language plpgsql as $$
declare n bigint;
begin
  execute q; get diagnostics n = row_count;
  if n > 0 then raise exception 'FAIL (allowed): %', label; end if;
  raise notice 'ok  %', label;
exception when insufficient_privilege then raise notice 'ok  %', label;
end $$;
create function t.check(ok boolean, label text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FAIL: %', label; end if; raise notice 'ok  %', label; end $$;
grant usage on schema t to anon, authenticated, service_role;

-- server submits an enquiry
set role service_role;
select public.submit_enquiry('{"full_name":"Test User","phone":"+919000000001","service_slug":"birthday","category":"Birthday Decoration","event_date":"2027-02-01","location":"Town","requirements":"Balloons please","budget_range":"Not sure yet"}','ip1') as ref;

set role anon;
select t.check((select count(*) from public.services) = 7, 'public sees only published services');
select t.denied('select * from public.event_inquiries', 'public cannot read enquiries');
select t.denied('select * from public.profiles', 'public cannot read profiles');
select t.denied($q$insert into public.event_inquiries(full_name,phone,category,event_date,location,requirements,budget_range) values ('x y','+919000000002','abc','2027-01-01','here','hello there','Not sure yet')$q$, 'public cannot insert enquiries directly');
select t.denied($q$select public.submit_enquiry('{}','x')$q$, 'public cannot call submit_enquiry');
select t.denied('update public.services set name=''hack''', 'public cannot edit services');
select t.denied($q$insert into storage.objects(bucket_id,name) values ('site-images','x')$q$, 'public cannot upload');

set role authenticated; set test.uid = '00000000-0000-0000-0000-00000000000b';
select t.check((select count(*) from public.event_inquiries) = 0, 'non-admin sees no enquiries');
select t.denied('update public.services set name=''hack''', 'non-admin cannot edit services');
select t.denied('update public.profiles set role=''admin''', 'non-admin cannot promote itself');
select t.denied($q$insert into storage.objects(bucket_id,name) values ('site-images','x')$q$, 'non-admin cannot upload');

set test.uid = '00000000-0000-0000-0000-00000000000a';
select t.check((select count(*) from public.event_inquiries) = 1, 'admin reads enquiries');
update public.event_inquiries set status='contacted';
select t.check((select count(*) from public.booking_status_history) = 2, 'status history is recorded');
select t.denied('update public.event_inquiries set full_name=''x y''', 'admin can change status only, not customer data');
insert into storage.objects(bucket_id,name) values ('site-images','ok');
select t.check(true, 'admin can upload');

set role service_role;
do $$ declare i int; begin
  for i in 1..10 loop
    perform public.submit_enquiry(jsonb_build_object('full_name','Rate Test','phone','+91900000001'||i%10,'category','Other event','event_date','2027-02-01','location','Town','requirements','Balloons please','budget_range','Not sure yet'),'ip2');
  end loop;
  raise exception 'FAIL: no rate limit';
exception when others then
  if sqlerrm <> 'RATE_LIMIT' then raise; end if;
  raise notice 'ok  rate limit per visitor';
end $$;
