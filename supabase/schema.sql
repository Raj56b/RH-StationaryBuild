-- ════════════════════════════════════════════════════════════════════
--  School Book & Stationery Concierge — Supabase schema
--  Idempotent: safe to run again after edits (Dashboard → SQL Editor → Run).
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────────────
-- 1. TABLES
-- ─────────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  role                    text not null default 'customer' check (role in ('customer', 'admin')),
  full_name               text,
  email                   text,
  phone_primary           text,
  phone_primary_whatsapp  boolean not null default true,
  phone_secondary         text,
  address                 text,
  city                    text,
  landmark                text,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create table if not exists public.saved_children (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  child_name     text not null,
  school_name    text,
  grade          text,
  class_section  text,
  index_number   text,
  created_at     timestamptz not null default now()
);
create index if not exists saved_children_user_idx on public.saved_children (user_id);

create sequence if not exists public.order_code_seq start 1001;

create table if not exists public.orders (
  id                   uuid primary key default gen_random_uuid(),
  order_code           text unique not null
                         default ('ORD-' || to_char(now(), 'YYYY') || '-' || nextval('public.order_code_seq')),
  user_id              uuid not null references auth.users (id) on delete cascade,
  status               text not null default 'order_received' check (status in (
                         'order_received', 'quote_sent', 'order_confirmed', 'purchasing',
                         'covering', 'packed', 'out_for_delivery', 'delivered', 'cancelled')),
  delivery_details     jsonb not null default '{}'::jsonb,
  payment_method       text not null default 'cod' check (payment_method in ('cod', 'bank_transfer')),
  payment_status       text not null default 'unpaid' check (payment_status in ('unpaid', 'slip_uploaded', 'paid')),
  payment_slip_url     text,
  quote_items_cost     numeric(12, 2),
  quote_covering_cost  numeric(12, 2),
  quote_delivery_cost  numeric(12, 2),
  quote_total          numeric(12, 2),
  quote_notes          text,
  change_request       text,
  delivery_proof       jsonb not null default '[]'::jsonb,
  received_by          text,
  -- Set only by the customer's own confirmation (5d, 5f); see the guard in 3c.
  delivery_signature   text,
  delivery_confirmed_at  timestamptz,
  delivery_confirmed_via text check (delivery_confirmed_via in ('signature', 'code')),
  needed_by_date       date,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
-- Added after first release; keeps older databases in step.
alter table public.orders add column if not exists change_request text;
alter table public.orders add column if not exists delivery_proof jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists received_by text;
alter table public.orders add column if not exists delivery_signature text;
alter table public.orders add column if not exists delivery_confirmed_at timestamptz;
alter table public.orders add column if not exists delivery_confirmed_via text check (delivery_confirmed_via in ('signature', 'code'));
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_status_idx on public.orders (status);

-- One-time delivery code per order. Only the customer can read it (through 5e);
-- admins can only check a code the customer reads out (5f). No policies on purpose.
create table if not exists public.order_delivery_codes (
  order_id         uuid primary key references public.orders (id) on delete cascade,
  code             text not null,
  failed_attempts  int not null default 0,
  created_at       timestamptz not null default now()
);

create table if not exists public.order_children (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders (id) on delete cascade,
  child_name          text not null,
  school_name         text,
  grade               text,
  class_section       text,
  index_number        text,
  service_type        text not null default 'full_package' check (service_type in ('full_package', 'covering_only')),
  cover_design        text not null default 'classic' check (cover_design in ('classic', 'playful', 'minimal', 'school')),
  cover_notes         text,
  plastic_type        text not null default 'standard_clear' check (plastic_type in ('standard_clear', 'heavy_glossy', 'heavy_matte')),
  label_subject_mode  text not null default 'preprint' check (label_subject_mode in ('preprint', 'blank')),
  manual_items        jsonb not null default '[]'::jsonb,
  stationery_addons   jsonb not null default '{"items": [], "notes": ""}'::jsonb,
  uploaded_files      jsonb not null default '[]'::jsonb,
  sort_order          int not null default 0
);
-- Name cards: the chosen template, and one entry per subject with how many books it has ([{"name":"Sinhala","qty":2}]).
alter table public.order_children add column if not exists name_card text not null default 'plain' check (char_length(name_card) <= 40);
alter table public.order_children add column if not exists label_subjects jsonb not null default '[]'::jsonb check (jsonb_typeof(label_subjects) = 'array');
create index if not exists order_children_order_idx on public.order_children (order_id);

create table if not exists public.order_status_history (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  status      text not null,
  note        text,
  created_at  timestamptz not null default now()
);
create index if not exists order_status_history_order_idx on public.order_status_history (order_id, created_at);

-- ─────────────────────────────────────────────────────────────────────
-- 2. HELPERS
-- ─────────────────────────────────────────────────────────────────────

-- SECURITY DEFINER bypasses RLS on profiles, so policies that call it never recurse.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Digits only, last 9 (drops country code / leading zero), for loose phone matching.
create or replace function public.phone_key(p text)
returns text
language sql
immutable
as $$
  select right(regexp_replace(coalesce(p, ''), '\D', '', 'g'), 9);
$$;

-- ─────────────────────────────────────────────────────────────────────
-- 3. TRIGGERS
-- ─────────────────────────────────────────────────────────────────────

-- 3a. New auth user (email or Google) → profile row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3b. Customers can never promote themselves. SQL Editor (no auth.uid()) and admins can.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3c. Orders: customers cannot pre-set status, payment or quote values.
create or replace function public.orders_before_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' and not public.is_admin() then
    new.status              := 'order_received';
    new.payment_status      := 'unpaid';
    new.payment_slip_url    := null;
    new.quote_items_cost    := null;
    new.quote_covering_cost := null;
    new.quote_delivery_cost := null;
    new.quote_notes         := null;
    new.change_request      := null;
    new.delivery_proof      := '[]'::jsonb;
    new.received_by         := null;
  end if;

  -- Delivery confirmation is the customer's word, so nobody can write it directly,
  -- admins included. Only the two confirm functions switch this guard off.
  if coalesce(current_setting('app.confirming_delivery', true), '') <> 'on' then
    if tg_op = 'INSERT' then
      new.delivery_signature     := null;
      new.delivery_confirmed_at  := null;
      new.delivery_confirmed_via := null;
    elsif new.delivery_signature is distinct from old.delivery_signature
       or new.delivery_confirmed_at is distinct from old.delivery_confirmed_at
       or new.delivery_confirmed_via is distinct from old.delivery_confirmed_via
       or (old.delivery_confirmed_at is not null and new.received_by is distinct from old.received_by) then
      raise exception 'Only the customer can confirm a delivery';
    end if;
  end if;

  if new.quote_items_cost is not null or new.quote_covering_cost is not null or new.quote_delivery_cost is not null then
    new.quote_total := coalesce(new.quote_items_cost, 0) + coalesce(new.quote_covering_cost, 0) + coalesce(new.quote_delivery_cost, 0);
  else
    new.quote_total := null;
  end if;

  -- A quote must have prices before the customer is asked to approve it.
  if new.status = 'quote_sent' and new.quote_total is null
     and (tg_op = 'INSERT' or old.status is distinct from 'quote_sent') then
    raise exception 'Add the quote prices before moving the order to Quote Sent';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists orders_before_write on public.orders;
create trigger orders_before_write
  before insert or update on public.orders
  for each row execute function public.orders_before_write();

-- 3d. Log "Order Received" automatically.
create or replace function public.orders_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.order_status_history (order_id, status, note)
  values (new.id, new.status, 'We have your list and will send a quote soon.');
  return new;
end;
$$;

drop trigger if exists orders_after_insert on public.orders;
create trigger orders_after_insert
  after insert on public.orders
  for each row execute function public.orders_after_insert();

-- ─────────────────────────────────────────────────────────────────────
-- 4. PRIVILEGES + ROW-LEVEL SECURITY
--    Grants open the door to signed-in users; RLS decides which rows.
--    Anonymous visitors get no table access at all (only the tracker RPC).
-- ─────────────────────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.profiles, public.saved_children, public.orders, public.order_children, public.order_status_history
  to authenticated;
revoke all on
  public.profiles, public.saved_children, public.orders, public.order_children, public.order_status_history
  from anon;
-- order_code's default calls nextval() as the signed-in customer.
grant usage, select on sequence public.order_code_seq to authenticated;
-- Delivery codes: no direct access for anyone; only the functions in 5e and 5f.
revoke all on public.order_delivery_codes from anon, authenticated;
alter table public.order_delivery_codes enable row level security;

alter table public.profiles             enable row level security;
alter table public.saved_children       enable row level security;
alter table public.orders               enable row level security;
alter table public.order_children       enable row level security;
alter table public.order_status_history enable row level security;

-- profiles
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own" on public.profiles
  for insert to authenticated with check (id = auth.uid() and role = 'customer');

drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- saved_children
drop policy if exists "children: own all" on public.saved_children;
create policy "children: own all" on public.saved_children
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "children: admin read" on public.saved_children;
create policy "children: admin read" on public.saved_children
  for select to authenticated using (public.is_admin());

-- orders (customers: read + create only; changes go through the RPCs below)
drop policy if exists "orders: read own or admin" on public.orders;
create policy "orders: read own or admin" on public.orders
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "orders: insert own" on public.orders;
create policy "orders: insert own" on public.orders
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders: admin delete" on public.orders;
create policy "orders: admin delete" on public.orders
  for delete to authenticated using (public.is_admin());

-- order_children
drop policy if exists "order_children: read own or admin" on public.order_children;
create policy "order_children: read own or admin" on public.order_children
  for select to authenticated using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

drop policy if exists "order_children: insert into own new order" on public.order_children;
create policy "order_children: insert into own new order" on public.order_children
  for insert to authenticated with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid() and o.status = 'order_received'
    )
  );

drop policy if exists "order_children: admin update" on public.order_children;
create policy "order_children: admin update" on public.order_children
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_children: admin delete" on public.order_children;
create policy "order_children: admin delete" on public.order_children
  for delete to authenticated using (public.is_admin());

-- order_status_history (customers read; only admins write directly)
drop policy if exists "history: read own or admin" on public.order_status_history;
create policy "history: read own or admin" on public.order_status_history
  for select to authenticated using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

drop policy if exists "history: admin insert" on public.order_status_history;
create policy "history: admin insert" on public.order_status_history
  for insert to authenticated with check (public.is_admin());

drop policy if exists "history: admin delete" on public.order_status_history;
create policy "history: admin delete" on public.order_status_history
  for delete to authenticated using (public.is_admin());

-- ─────────────────────────────────────────────────────────────────────
-- 5. RPCs
-- ─────────────────────────────────────────────────────────────────────

-- 5a. Public tracker: order code + phone. Returns no names, addresses or prices.
create or replace function public.track_order_public(p_order_code text, p_phone text)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_key   text := public.phone_key(p_phone);
begin
  if length(v_key) < 7 then
    return null;
  end if;

  select * into v_order
  from public.orders o
  where upper(trim(o.order_code)) = upper(trim(p_order_code))
    and (public.phone_key(o.delivery_details ->> 'phone_primary') = v_key
      or public.phone_key(o.delivery_details ->> 'phone_secondary') = v_key)
  limit 1;

  if not found then
    return null;
  end if;

  return json_build_object(
    'order_code',     v_order.order_code,
    'status',         v_order.status,
    'created_at',     v_order.created_at,
    'needed_by_date', v_order.needed_by_date,
    'order_status_history', coalesce((
      select json_agg(json_build_object('status', h.status, 'note', h.note, 'created_at', h.created_at) order by h.created_at)
      from public.order_status_history h
      where h.order_id = v_order.id
    ), '[]'::json)
  );
end;
$$;

revoke all on function public.track_order_public(text, text) from public;
grant execute on function public.track_order_public(text, text) to anon, authenticated;

-- 5b. Customer approves the quote or asks for changes.
create or replace function public.customer_respond_quote(p_order_id uuid, p_approve boolean, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id and user_id = auth.uid();
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'quote_sent' then
    raise exception 'This quote can no longer be changed';
  end if;

  if p_approve then
    update public.orders set status = 'order_confirmed', change_request = null where id = p_order_id;
    insert into public.order_status_history (order_id, status, note)
    values (p_order_id, 'order_confirmed', 'Quote approved. We are getting started.');
  else
    update public.orders set status = 'order_received', change_request = nullif(trim(p_note), '') where id = p_order_id;
    insert into public.order_status_history (order_id, status, note)
    values (p_order_id, 'order_received', 'Changes requested: ' || coalesce(nullif(trim(p_note), ''), 'see WhatsApp'));
  end if;
end;
$$;

revoke all on function public.customer_respond_quote(uuid, boolean, text) from public;
grant execute on function public.customer_respond_quote(uuid, boolean, text) to authenticated;

-- 5c. Customer attaches a bank-transfer slip they already uploaded to Storage.
create or replace function public.customer_attach_payment_slip(p_order_id uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id and user_id = auth.uid();
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.payment_method <> 'bank_transfer' then
    raise exception 'This order is not paid by bank transfer';
  end if;
  if v_order.status in ('order_received', 'cancelled') then
    raise exception 'You can upload a slip once your quote is ready';
  end if;
  if split_part(p_path, '/', 1) <> auth.uid()::text then
    raise exception 'Invalid file path';
  end if;

  update public.orders
  set payment_slip_url = p_path,
      payment_status = case when payment_status = 'paid' then 'paid' else 'slip_uploaded' end
  where id = p_order_id;
end;
$$;

revoke all on function public.customer_attach_payment_slip(uuid, text) from public;
grant execute on function public.customer_attach_payment_slip(uuid, text) to authenticated;

-- 5d. Customer confirms delivery by signing on their own phone, signed in to their own account.
--     The signature was uploaded to their folder first: {uid}/{order id}/delivery/...
create or replace function public.customer_confirm_delivery(p_order_id uuid, p_signature_path text, p_received_by text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_name  text;
begin
  select * into v_order from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'out_for_delivery' then
    raise exception 'You can confirm once your order is out for delivery';
  end if;
  if split_part(coalesce(p_signature_path, ''), '/', 1) <> auth.uid()::text
     or split_part(p_signature_path, '/', 2) <> p_order_id::text then
    raise exception 'Invalid signature file';
  end if;

  v_name := coalesce(nullif(trim(p_received_by), ''), nullif(trim(v_order.delivery_details ->> 'full_name'), ''), 'the customer');

  perform set_config('app.confirming_delivery', 'on', true);
  update public.orders
  set status = 'delivered',
      received_by = v_name,
      delivery_signature = p_signature_path,
      delivery_confirmed_at = now(),
      delivery_confirmed_via = 'signature'
  where id = p_order_id;
  perform set_config('app.confirming_delivery', 'off', true);

  insert into public.order_status_history (order_id, status, note)
  values (p_order_id, 'delivered', 'Received by ' || v_name || '. Confirmed with a signature from the customer''s account.');
end;
$$;

revoke all on function public.customer_confirm_delivery(uuid, text, text) from public;
grant execute on function public.customer_confirm_delivery(uuid, text, text) to authenticated;

-- 5e. Customer reads their delivery code (created the first time they look).
create or replace function public.customer_delivery_code(p_order_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  if not exists (select 1 from public.orders where id = p_order_id and user_id = auth.uid() and status = 'out_for_delivery') then
    return null;
  end if;
  insert into public.order_delivery_codes (order_id, code)
  values (p_order_id, lpad(((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))::bit(28)::int) % 10000)::text, 4, '0'))
  on conflict (order_id) do nothing;
  select code into v_code from public.order_delivery_codes where order_id = p_order_id;
  return v_code;
end;
$$;

revoke all on function public.customer_delivery_code(uuid) from public;
grant execute on function public.customer_delivery_code(uuid) to authenticated;

-- 5f. Admin enters the code the customer reads out. Five wrong tries locks it.
create or replace function public.admin_confirm_delivery_code(p_order_id uuid, p_code text, p_received_by text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_row   public.order_delivery_codes;
  v_name  text;
begin
  if not public.is_admin() then
    raise exception 'Only admins can do this';
  end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'out_for_delivery' then
    raise exception 'Move the order to Out for Delivery first';
  end if;
  select * into v_row from public.order_delivery_codes where order_id = p_order_id for update;
  if not found then
    raise exception 'The customer has not opened their delivery code yet. Ask them to open the order on their phone.';
  end if;
  if v_row.failed_attempts >= 5 then
    return json_build_object('ok', false, 'attempts_left', 0);
  end if;
  if v_row.code <> regexp_replace(coalesce(p_code, ''), '\D', '', 'g') then
    update public.order_delivery_codes set failed_attempts = failed_attempts + 1 where order_id = p_order_id;
    return json_build_object('ok', false, 'attempts_left', 4 - v_row.failed_attempts);
  end if;

  v_name := coalesce(nullif(trim(p_received_by), ''), nullif(trim(v_order.delivery_details ->> 'full_name'), ''), 'the customer');

  perform set_config('app.confirming_delivery', 'on', true);
  update public.orders
  set status = 'delivered',
      received_by = v_name,
      delivery_confirmed_at = now(),
      delivery_confirmed_via = 'code'
  where id = p_order_id;
  perform set_config('app.confirming_delivery', 'off', true);

  insert into public.order_status_history (order_id, status, note)
  values (p_order_id, 'delivered', 'Received by ' || v_name || '. Confirmed with the customer''s delivery code.');
  return json_build_object('ok', true, 'attempts_left', 5 - v_row.failed_attempts);
end;
$$;

revoke all on function public.admin_confirm_delivery_code(uuid, text, text) from public;
grant execute on function public.admin_confirm_delivery_code(uuid, text, text) to authenticated;

-- ─────────────────────────────────────────────────────────────────────
-- 6. STORAGE: private bucket "order-uploads", files under {auth.uid()}/...
-- ─────────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'order-uploads', 'order-uploads', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif', 'application/pdf']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "order-uploads: insert own folder" on storage.objects;
create policy "order-uploads: insert own folder" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'order-uploads' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admins add delivery-proof photos into the customer's folder, so the customer can see them too.
drop policy if exists "order-uploads: admin insert" on storage.objects;
create policy "order-uploads: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'order-uploads' and public.is_admin());

drop policy if exists "order-uploads: read own or admin" on storage.objects;
create policy "order-uploads: read own or admin" on storage.objects
  for select to authenticated using (
    bucket_id = 'order-uploads'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- A customer's delivery signature can't be deleted, so it stays as their proof.
drop policy if exists "order-uploads: admin delete" on storage.objects;
create policy "order-uploads: admin delete" on storage.objects
  for delete to authenticated using (
    bucket_id = 'order-uploads' and public.is_admin()
    and not exists (select 1 from public.orders o where o.delivery_signature = storage.objects.name)
  );

-- ─────────────────────────────────────────────────────────────────────
-- 7. NOTIFICATIONS: every order change is sent to the "notify" Edge Function,
--    which decides who to email / message. Inactive until the two Vault
--    secrets exist (SETUP_AND_DEPLOY.md, section 7e). Never blocks an order.
-- ─────────────────────────────────────────────────────────────────────

create extension if not exists pg_net;

create or replace function public.orders_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_url    text;
  v_secret text;
begin
  begin
    select decrypted_secret into v_url from vault.decrypted_secrets where name = 'notify_url';
    select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'notify_secret';
    if v_url is not null and v_secret is not null then
      perform net.http_post(
        url := v_url,
        body := jsonb_build_object(
          'type', tg_op,
          'table', tg_table_name,
          'record', to_jsonb(new),
          'old_record', case when tg_op = 'UPDATE' then to_jsonb(old) end
        ),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', v_secret),
        timeout_milliseconds := 10000
      );
    end if;
  exception when others then
    raise warning 'orders_notify skipped: %', sqlerrm;
  end;
  return new;
end;
$$;

revoke all on function public.orders_notify() from public;

drop trigger if exists orders_notify on public.orders;
create trigger orders_notify
  after insert or update on public.orders
  for each row execute function public.orders_notify();

-- ─────────────────────────────────────────────────────────────────────
-- 8. Make yourself an admin (run once, after signing up on the site):
--    update public.profiles set role = 'admin' where email = 'you@example.com';
-- ─────────────────────────────────────────────────────────────────────
