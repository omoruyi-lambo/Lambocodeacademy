-- Shared abuse controls. The application uses the service-role client only for these server-side operations.
create table if not exists public.disposable_email_domains (
  domain text primary key check (domain = lower(domain) and length(domain) between 3 and 253),
  created_at timestamptz not null default now(),
  source text not null default 'maintained-list'
);
alter table public.disposable_email_domains enable row level security;

insert into public.disposable_email_domains(domain) values
  ('10minutemail.com'), ('guerrillamail.com'), ('mailinator.com'), ('tempmail.com'),
  ('throwaway.email'), ('yopmail.com'), ('getnada.com'), ('sharklasers.com')
on conflict (domain) do nothing;

create table if not exists public.security_rate_limits (
  key text primary key,
  window_started_at timestamptz not null,
  hit_count integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.security_rate_limits enable row level security;

create or replace function public.consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns table(allowed boolean, retry_after_seconds integer)
language plpgsql security definer set search_path = public
as $$
declare row public.security_rate_limits%rowtype; now_at timestamptz := clock_timestamp();
begin
  if p_limit < 1 or p_window_seconds < 1 or length(p_key) > 300 then return query select false, p_window_seconds; return; end if;
  select * into row from public.security_rate_limits where key = p_key for update;
  if not found then
    insert into public.security_rate_limits(key, window_started_at, hit_count) values (p_key, now_at, 1);
    return query select true, p_window_seconds; return;
  end if;
  if row.window_started_at + make_interval(secs => p_window_seconds) <= now_at then
    update public.security_rate_limits set window_started_at = now_at, hit_count = 1, updated_at = now_at where key = p_key;
    return query select true, p_window_seconds; return;
  end if;
  if row.hit_count >= p_limit then
    return query select false, greatest(1, ceil(extract(epoch from (row.window_started_at + make_interval(secs => p_window_seconds) - now_at)))::integer); return;
  end if;
  update public.security_rate_limits set hit_count = hit_count + 1, updated_at = now_at where key = p_key;
  return query select true, greatest(1, ceil(extract(epoch from (row.window_started_at + make_interval(secs => p_window_seconds) - now_at)))::integer);
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

create table if not exists public.security_audit_logs (
  id uuid primary key default gen_random_uuid(), action text not null, entity_id uuid,
  metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
alter table public.security_audit_logs enable row level security;
create index if not exists security_audit_logs_created_idx on public.security_audit_logs(created_at desc);
revoke all on public.security_audit_logs from anon, authenticated;

-- Apply to existing profile policies: protected server pages must require verified email.
-- The application also checks this server-side before rendering protected routes.
