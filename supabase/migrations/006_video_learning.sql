-- Lambo Code Academy — Migration 006: protected video learning and resources

alter table public.lesson_progress
  add column if not exists last_watched_at timestamptz;

create table if not exists public.lesson_videos (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null unique references public.lessons(id) on delete cascade,
  provider text not null check (provider in ('cloudflare_stream', 'mux', 'bunny_stream')),
  provider_asset_id text not null,
  playback_id text,
  thumbnail_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  processing_status text not null default 'processing' check (processing_status in ('processing', 'ready', 'error', 'unpublished')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null,
  file_path text not null unique,
  file_type text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 52428800),
  created_at timestamptz not null default now()
);

create index if not exists lesson_videos_status_idx on public.lesson_videos(processing_status);
create index if not exists lesson_resources_lesson_idx on public.lesson_resources(lesson_id);

alter table public.lesson_videos enable row level security;
alter table public.lesson_resources enable row level security;

drop policy if exists "lesson videos: authorised read" on public.lesson_videos;
create policy "lesson videos: authorised read" on public.lesson_videos for select using (
  public.is_admin()
  or (public.is_instructor_or_admin() and exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    where l.id = lesson_id and c.instructor_id = auth.uid()
  ))
  or exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    join public.enrollments e on e.course_id = c.id
    where l.id = lesson_id and l.is_published = true and c.status = 'available'
      and e.student_id = auth.uid() and e.enrollment_status = 'enrolled'
  )
);

drop policy if exists "lesson videos: staff manage" on public.lesson_videos;
create policy "lesson videos: staff manage" on public.lesson_videos for all using (
  public.is_admin() or (public.is_instructor_or_admin() and exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    where l.id = lesson_id and c.instructor_id = auth.uid()
  ))
) with check (
  public.is_admin() or (public.is_instructor_or_admin() and exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    where l.id = lesson_id and c.instructor_id = auth.uid()
  ))
);

drop policy if exists "lesson resources: authorised read" on public.lesson_resources;
create policy "lesson resources: authorised read" on public.lesson_resources for select using (
  public.is_admin() or exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    join public.enrollments e on e.course_id = c.id
    where l.id = lesson_id and l.is_published = true and c.status = 'available'
      and e.student_id = auth.uid() and e.enrollment_status = 'enrolled'
  )
);

drop policy if exists "lesson resources: staff manage" on public.lesson_resources;
create policy "lesson resources: staff manage" on public.lesson_resources for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "storage: enrolled lesson resource read" on storage.objects;
create policy "storage: enrolled lesson resource read" on storage.objects for select to authenticated using (
  bucket_id = 'lesson-resources' and (
    public.is_admin() or exists (
      select 1 from public.lesson_resources r
      join public.lessons l on l.id = r.lesson_id
      join public.courses c on c.id = l.course_id
      join public.enrollments e on e.course_id = c.id
      where r.file_path = name and l.is_published = true and c.status = 'available'
        and e.student_id = auth.uid() and e.enrollment_status = 'enrolled'
    )
  )
);
