-- SR Events: schema, constraints, indexes, Row Level Security and storage policies.
-- Run once in Supabase (SQL Editor, or `supabase db push`), then run supabase/seed.sql.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'viewer' check (role in ('admin','viewer')),
  created_at timestamptz not null default now()
);

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 2 and 80),
  sort int not null default 0
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 2 and 100),
  summary text not null default '' check (length(summary) <= 300),
  description text not null default '' check (length(description) <= 3000),
  options text[] not null default '{}',
  sort int not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.service_categories(id) on delete set null,
  src text not null check (src ~ '^(/|https://)'),
  storage_path text,
  alt text not null check (length(alt) between 3 and 200),
  -- genuine work, stock photography and concept renders are never mixed
  kind text not null default 'real' check (kind in ('real','stock','concept')),
  width int not null default 1200 check (width > 0),
  height int not null default 900 check (height > 0),
  sort int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.rental_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 100),
  description text not null default '' check (length(description) <= 600),
  price numeric(10,2) check (price >= 0),            -- null = "ask for price"
  price_unit text check (length(price_unit) <= 40),
  availability text not null default 'on_request'
    check (availability in ('available','unavailable','on_request')),
  image_url text check (image_url ~ '^(/|https://)'),
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.event_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  full_name text not null check (length(full_name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  email text check (length(email) <= 120),
  service_id uuid references public.services(id) on delete set null,
  category text not null check (length(category) between 2 and 100),
  event_date date not null,
  location text not null check (length(location) between 2 and 200),
  requirements text not null check (length(requirements) between 5 and 2000),
  budget_range text not null check (length(budget_range) <= 40),
  message text check (length(message) <= 2000),
  status text not null default 'pending'
    check (status in ('pending','contacted','accepted','rejected')),
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.booking_status_history (
  id bigint generated always as identity primary key,
  inquiry_id uuid not null references public.event_inquiries(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create index on public.services (is_published, sort);
create index on public.services (category_id);
create index on public.portfolio_images (is_published, kind, sort);
create index on public.portfolio_images (category_id);
create index on public.event_inquiries (status, created_at desc);
create index on public.event_inquiries (phone, created_at);
create index on public.event_inquiries (ip_hash, created_at);
create index on public.booking_status_history (inquiry_id, changed_at);

-- ---------- helpers & triggers ----------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;  -- always 'viewer'
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.log_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.booking_status_history (inquiry_id, old_status, new_status, changed_by)
    values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status,
            (select id from public.profiles where id = auth.uid()));
  end if;
  return new;
end $$;
create trigger inquiry_status_log after insert or update of status on public.event_inquiries
  for each row execute function public.log_status_change();

-- Only the server (service role) may call this. Rate limits are enforced atomically.
create function public.submit_enquiry(p jsonb, p_ip_hash text) returns text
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
    (full_name, phone, email, service_id, category, event_date, location, requirements, budget_range, message, ip_hash)
  values
    (p->>'full_name', p->>'phone', nullif(p->>'email',''),
     (select id from public.services where slug = p->>'service_slug'),
     p->>'category', (p->>'event_date')::date, p->>'location', p->>'requirements',
     p->>'budget_range', nullif(p->>'message',''), p_ip_hash)
  returning reference into v_ref;
  return v_ref;
end $$;

-- ---------- privileges ----------
revoke all on all tables in schema public from anon, authenticated;
revoke execute on function public.submit_enquiry(jsonb,text) from public, anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant select on public.service_categories, public.services, public.portfolio_images,
  public.rental_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.service_categories, public.services,
  public.portfolio_images, public.rental_items, public.site_settings to authenticated;
grant select on public.profiles, public.event_inquiries, public.booking_status_history to authenticated;
grant update (status) on public.event_inquiries to authenticated;
grant delete on public.event_inquiries to authenticated;
grant all on all tables in schema public to service_role;
grant execute on function public.submit_enquiry(jsonb,text) to service_role;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_images enable row level security;
alter table public.rental_items enable row level security;
alter table public.event_inquiries enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.site_settings enable row level security;

create policy "own profile or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "public read" on public.service_categories for select using (true);
create policy "public read published" on public.services for select using (is_published or public.is_admin());
create policy "public read published" on public.portfolio_images for select using (is_published or public.is_admin());
create policy "public read published" on public.rental_items for select using (is_published or public.is_admin());
create policy "public read" on public.site_settings for select using (true);

create policy "admin write" on public.service_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.services for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.portfolio_images for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.rental_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admin read" on public.event_inquiries for select to authenticated using (public.is_admin());
create policy "admin update" on public.event_inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.event_inquiries for delete to authenticated using (public.is_admin());
create policy "admin read" on public.booking_status_history for select to authenticated using (public.is_admin());

-- live "new enquiry" updates in the dashboard (RLS still applies)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.event_inquiries;
  end if;
end $$;

-- ---------- storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images','site-images', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "admin upload images" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and public.is_admin());
create policy "admin list images" on storage.objects for select to authenticated
  using (bucket_id = 'site-images' and public.is_admin());
create policy "admin update images" on storage.objects for update to authenticated
  using (bucket_id = 'site-images' and public.is_admin());
create policy "admin delete images" on storage.objects for delete to authenticated
  using (bucket_id = 'site-images' and public.is_admin());
