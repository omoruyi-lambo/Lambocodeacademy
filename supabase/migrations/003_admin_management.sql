-- Lambo Code Academy — Migration 003: admin management and curriculum

alter table public.courses drop constraint if exists courses_status_check;
alter table public.courses add constraint courses_status_check check (status in ('draft', 'coming-soon', 'available', 'archived'));

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  module_order integer not null check (module_order > 0),
  created_at timestamptz not null default now(),
  unique (course_id, module_order)
);

alter table public.lessons add column if not exists module_id uuid references public.course_modules(id) on delete cascade;
alter table public.lessons add column if not exists estimated_duration integer check (estimated_duration is null or estimated_duration > 0);
alter table public.lessons add column if not exists resources jsonb not null default '[]'::jsonb;
alter table public.lessons add column if not exists updated_at timestamptz not null default now();

alter table public.assignments add column if not exists submission_instructions text not null default '';
alter table public.assignment_submissions add column if not exists feedback text;

alter table public.profiles add column if not exists is_suspended boolean not null default false;

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists course_modules_course_id_idx on public.course_modules(course_id);
create index if not exists lessons_module_id_idx on public.lessons(module_id);
create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at desc);

alter table public.course_modules enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "modules: public read published" on public.course_modules;
create policy "modules: public read published" on public.course_modules for select using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'available') or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));
drop policy if exists "modules: staff manage" on public.course_modules;
create policy "modules: staff manage" on public.course_modules for all using (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid()))) with check (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));

drop policy if exists "audit: admins read" on public.audit_logs;
create policy "audit: admins read" on public.audit_logs for select using (public.is_admin());
drop policy if exists "audit: admins insert" on public.audit_logs;
create policy "audit: admins insert" on public.audit_logs for insert with check (public.is_admin() and actor_id = auth.uid());

-- Storage buckets are private. Upload/download policies are scoped to admins
-- and authorised instructors; paid video playback remains a future stage.
insert into storage.buckets (id, name, public) values
  ('course-assets', 'course-assets', false),
  ('lesson-resources', 'lesson-resources', false)
on conflict (id) do update set public = false;

drop policy if exists "storage: staff upload course assets" on storage.objects;
create policy "storage: staff upload course assets" on storage.objects for insert to authenticated with check (bucket_id = 'course-assets' and public.is_instructor_or_admin());
drop policy if exists "storage: admins manage course assets" on storage.objects;
create policy "storage: admins manage course assets" on storage.objects for all to authenticated using (bucket_id in ('course-assets', 'lesson-resources') and public.is_admin()) with check (bucket_id in ('course-assets', 'lesson-resources') and public.is_admin());
