-- Lambo Code Academy — Migration 009: safe public curriculum preview metadata

alter table public.lessons add column if not exists is_free_preview boolean not null default false;

drop policy if exists "lessons: enrolled or staff read" on public.lessons;
create policy "lessons: published curriculum read" on public.lessons for select using (
  is_published = true and exists (
    select 1 from public.courses c where c.id = course_id and c.status = 'available'
  )
);
