-- Lambo Code Academy — Migration 005: Flutterwave orders and payments

alter table public.courses add column if not exists currency text not null default 'NGN';
alter table public.courses drop constraint if exists courses_currency_check;
alter table public.courses add constraint courses_currency_check check (currency in ('NGN', 'USD', 'GBP', 'EUR'));

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  order_reference text not null unique,
  total_amount numeric(12,2) not null check (total_amount > 0),
  currency text not null check (currency in ('NGN', 'USD', 'GBP', 'EUR')),
  order_status text not null default 'pending' check (order_status in ('pending', 'paid', 'failed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  course_id uuid not null references public.courses(id) on delete restrict,
  transaction_reference text not null unique,
  flutterwave_transaction_id text unique,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null check (currency in ('NGN', 'USD', 'GBP', 'EUR')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'successful', 'failed', 'cancelled')),
  payment_method text,
  created_at timestamptz not null default now(),
  verified_at timestamptz
);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  event_type text not null,
  event_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists orders_student_created_idx on public.orders(student_id, created_at desc);
create index if not exists payments_student_created_idx on public.payments(student_id, created_at desc);
create index if not exists payments_course_idx on public.payments(course_id);
create index if not exists payment_events_payment_idx on public.payment_events(payment_id, created_at desc);

alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;

drop policy if exists "orders: owner read" on public.orders;
create policy "orders: owner read" on public.orders for select using (student_id = auth.uid() or public.is_admin());
drop policy if exists "orders: owner create" on public.orders;
create policy "orders: owner create" on public.orders for insert with check (student_id = auth.uid());
drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "payments: owner read" on public.payments;
create policy "payments: owner read" on public.payments for select using (student_id = auth.uid() or public.is_admin());
drop policy if exists "payments: owner create" on public.payments;
create policy "payments: owner create" on public.payments for insert with check (student_id = auth.uid());
drop policy if exists "payments: admin update" on public.payments;
create policy "payments: admin update" on public.payments for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "payment events: owner read" on public.payment_events;
create policy "payment events: owner read" on public.payment_events for select using (exists (select 1 from public.payments p where p.id = payment_id and (p.student_id = auth.uid() or public.is_admin())));
drop policy if exists "payment events: admin insert" on public.payment_events;
create policy "payment events: admin insert" on public.payment_events for insert with check (public.is_admin());
