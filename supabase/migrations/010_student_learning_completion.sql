-- Lambo Code Academy — Migration 010: student learning completion access

alter table public.enrollments add column if not exists completed_at timestamptz;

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
      and e.student_id = auth.uid() and e.enrollment_status in ('enrolled', 'completed')
  )
);

drop policy if exists "lesson resources: authorised read" on public.lesson_resources;
create policy "lesson resources: authorised read" on public.lesson_resources for select using (
  public.is_admin() or exists (
    select 1 from public.lessons l join public.courses c on c.id = l.course_id
    join public.enrollments e on e.course_id = c.id
    where l.id = lesson_id and l.is_published = true and c.status = 'available'
      and e.student_id = auth.uid() and e.enrollment_status in ('enrolled', 'completed')
  )
);

drop policy if exists "storage: enrolled lesson resource read" on storage.objects;
create policy "storage: enrolled lesson resource read" on storage.objects for select to authenticated using (
  bucket_id = 'lesson-resources' and (
    public.is_admin() or exists (
      select 1 from public.lesson_resources r
      join public.lessons l on l.id = r.lesson_id
      join public.courses c on c.id = l.course_id
      join public.enrollments e on e.course_id = c.id
      where r.file_path = name and l.is_published = true and c.status = 'available'
        and e.student_id = auth.uid() and e.enrollment_status in ('enrolled', 'completed')
    )
  )
);
