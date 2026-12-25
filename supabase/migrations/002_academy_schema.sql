-- Lambo Code Academy — Migration 002: academy schema, seed catalogue and RLS
-- Run after 001_profiles.sql in the Supabase SQL editor or with Supabase CLI.

-- Expand the role set without allowing users to self-promote.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'instructor', 'admin'));

create or replace function public.prevent_profile_privilege_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    new.role := old.role;
    new.email := old.email;
    new.id := old.id;
  end if;
  return new;
end;
$$;

create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;
create or replace function public.is_instructor_or_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_user_role() in ('instructor', 'admin'), false);
$$;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_instructor_or_admin() to authenticated;

drop trigger if exists prevent_profile_privilege_escalation on public.profiles;
create trigger prevent_profile_privilege_escalation before update on public.profiles for each row execute function public.prevent_profile_privilege_escalation();

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete restrict,
  instructor_id uuid references public.profiles(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  thumbnail_url text,
  level text not null,
  price numeric(12,2),
  status text not null default 'coming-soon' check (status in ('coming-soon', 'available', 'archived')),
  learning_objectives jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  intended_audience text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrollment_status text not null default 'enrolled' check (enrollment_status in ('enrolled', 'completed', 'cancelled')),
  enrolled_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  lesson_order integer not null check (lesson_order > 0),
  video_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (course_id, lesson_order)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  last_position integer not null default 0 check (last_position >= 0),
  updated_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  due_date timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  submission_text text,
  submission_url text,
  submitted_at timestamptz not null default now(),
  status text not null default 'submitted' check (status in ('submitted', 'reviewed', 'returned')),
  unique (assignment_id, student_id)
);

create index if not exists courses_department_id_idx on public.courses(department_id);
create index if not exists courses_status_idx on public.courses(status);
create index if not exists enrollments_student_id_idx on public.enrollments(student_id);
create index if not exists enrollments_course_id_idx on public.enrollments(course_id);
create index if not exists lessons_course_id_idx on public.lessons(course_id);
create index if not exists lesson_progress_student_id_idx on public.lesson_progress(student_id);
create index if not exists assignments_course_id_idx on public.assignments(course_id);
create index if not exists assignment_submissions_student_id_idx on public.assignment_submissions(student_id);

drop trigger if exists courses_updated_at on public.courses;
create trigger courses_updated_at before update on public.courses for each row execute function public.handle_updated_at();

insert into public.departments (name, slug, description) values
  ('AI & Automation', 'ai-automation', 'Practical AI tools, automation and modern productivity workflows.'),
  ('Software & Web Development', 'software-web-development', 'The foundations and practice of building useful digital products.'),
  ('Graphics & Digital Design', 'graphics-digital-design', 'Visual communication, social content and brand identity design.')
on conflict (slug) do update set name = excluded.name, description = excluded.description;

insert into public.courses (department_id, title, slug, description, thumbnail_url, level, price, status, learning_objectives, requirements, intended_audience)
select d.id, c.title, c.slug, c.description, c.thumbnail_url, c.level, null, 'coming-soon', c.learning_objectives::jsonb, c.requirements::jsonb, c.intended_audience
from public.departments d
join (values
  ('ai-automation', 'Complete AI Tools Masterclass', 'complete-ai-tools-masterclass', 'Learn how to use modern AI tools for writing, research, productivity, content creation and everyday tasks.', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=85', 'Beginner', '["Understand the foundations of modern AI tools", "Write clearer and more useful prompts", "Use AI for research, writing and everyday productivity"]', '["No prior AI or technical experience required"]', 'Students, creators, professionals and curious beginners who want a useful foundation in AI.'),
  ('ai-automation', 'AI Video Creation Masterclass', 'ai-video-creation-masterclass', 'Learn how to create engaging videos using AI-powered video generation, editing, narration and visual production tools.', 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=1200&q=85', 'Beginner to Intermediate', '["Plan a short-form video from concept to export", "Write scripts and prompts for visual storytelling", "Combine generated visuals, voice and edits into a coherent piece"]', '["No prior video production experience required"]', 'Creators, marketers and beginners who want to explore AI-assisted video production.'),
  ('ai-automation', 'AI for Business and Productivity', 'ai-for-business-and-productivity', 'Discover how AI can help individuals and businesses work smarter, automate repetitive tasks and improve productivity.', 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85', 'Beginner', '["Spot repetitive tasks that can be improved with AI", "Map a simple AI-assisted workflow", "Evaluate AI outputs responsibly in a work context"]', '["No prior technical experience required"]', 'Professionals, founders, students and teams exploring practical AI adoption.'),
  ('software-web-development', 'Complete Web Development for Beginners', 'complete-web-development-for-beginners', 'Start your web development journey by learning how websites are structured, designed and built.', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85', 'Beginner', '["Understand how websites are structured", "Style responsive layouts with CSS", "Add interactivity with JavaScript", "Build practical website projects"]', '["No prior coding experience required"]', 'Complete beginners who want to start building for the web.'),
  ('software-web-development', 'Frontend Web Development with React', 'frontend-web-development-with-react', 'Learn to build interactive and responsive web interfaces using React.', 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=85', 'Intermediate', '["Structure interfaces with reusable components", "Manage data with props and state", "Use hooks in practical frontend projects"]', '["Basic HTML, CSS and JavaScript familiarity"]', 'Developers with basic HTML, CSS and JavaScript knowledge.'),
  ('software-web-development', 'Full-Stack Web Development', 'full-stack-web-development', 'Understand how frontend and backend technologies work together to build complete web applications.', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=85', 'Intermediate', '["Explain how frontend and backend systems communicate", "Design a simple API-backed application", "Understand the role of databases and deployment"]', '["Basic JavaScript and web development experience recommended"]', 'Developers ready to understand the complete web application stack.'),
  ('graphics-digital-design', 'Graphics Design Fundamentals', 'graphics-design-fundamentals', 'Learn the foundations of visual communication and create professional digital designs.', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=85', 'Beginner', '["Apply core visual design principles", "Choose type and colour with intention", "Create clear layouts for digital communication"]', '["No prior design experience required"]', 'Beginners who want a practical introduction to visual and digital design.'),
  ('graphics-digital-design', 'Professional Social Media Design', 'professional-social-media-design', 'Learn to create attractive promotional graphics and branded content for social media platforms.', 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=85', 'Beginner', '["Plan a social graphic around a clear message", "Create consistent branded content", "Adapt layouts for different social platforms"]', '["Basic computer skills; no formal design experience required"]', 'Small businesses, creators and aspiring designers creating content for social media.'),
  ('graphics-digital-design', 'Brand Identity Design', 'brand-identity-design', 'Learn how to develop consistent visual identities for businesses, brands and organisations.', 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=85', 'Beginner to Intermediate', '["Translate a brand idea into visual direction", "Build a considered type and colour system", "Present a cohesive identity concept"]', '["Basic visual design knowledge is helpful but not required"]', 'Designers and creative beginners ready to explore brand identity work.')
) as c(department_slug, title, slug, description, thumbnail_url, level, learning_objectives, requirements, intended_audience) on c.department_slug = d.slug
on conflict (slug) do update set department_id = excluded.department_id, title = excluded.title, description = excluded.description, thumbnail_url = excluded.thumbnail_url, level = excluded.level, learning_objectives = excluded.learning_objectives, requirements = excluded.requirements, intended_audience = excluded.intended_audience;

alter table public.departments enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;

drop policy if exists "profiles: admin read" on public.profiles;
create policy "profiles: admin read" on public.profiles for select using (public.is_admin());
drop policy if exists "profiles: admin manage" on public.profiles;
create policy "profiles: admin manage" on public.profiles for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "profiles: owner can update permitted fields" on public.profiles;
create policy "profiles: owner can update permitted fields" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "departments: public read active" on public.departments;
create policy "departments: public read active" on public.departments for select using (is_active = true or public.is_admin());
drop policy if exists "departments: admin manage" on public.departments;
create policy "departments: admin manage" on public.departments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "courses: public read catalogue" on public.courses;
create policy "courses: public read catalogue" on public.courses for select using (status in ('coming-soon', 'available') or public.is_admin() or (public.is_instructor_or_admin() and instructor_id = auth.uid()));
drop policy if exists "courses: staff manage" on public.courses;
create policy "courses: staff manage" on public.courses for all using (public.is_admin() or (public.is_instructor_or_admin() and instructor_id = auth.uid())) with check (public.is_admin() or (public.is_instructor_or_admin() and instructor_id = auth.uid()));

drop policy if exists "enrollments: owner read" on public.enrollments;
create policy "enrollments: owner read" on public.enrollments for select using (student_id = auth.uid() or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));
drop policy if exists "enrollments: admin manage" on public.enrollments;
create policy "enrollments: admin manage" on public.enrollments for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "lessons: enrolled or staff read" on public.lessons;
create policy "lessons: enrolled or staff read" on public.lessons for select using (is_published = true and (exists (select 1 from public.enrollments e where e.course_id = lessons.course_id and e.student_id = auth.uid() and e.enrollment_status = 'enrolled') or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = lessons.course_id and c.instructor_id = auth.uid()))));
drop policy if exists "lessons: staff manage" on public.lessons;
create policy "lessons: staff manage" on public.lessons for all using (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid()))) with check (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));

drop policy if exists "lesson progress: owner manage" on public.lesson_progress;
create policy "lesson progress: owner manage" on public.lesson_progress for all using (student_id = auth.uid() or public.is_admin()) with check (student_id = auth.uid() or public.is_admin());

drop policy if exists "assignments: enrolled or staff read" on public.assignments;
create policy "assignments: enrolled or staff read" on public.assignments for select using (exists (select 1 from public.enrollments e where e.course_id = assignments.course_id and e.student_id = auth.uid()) or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));
drop policy if exists "assignments: staff manage" on public.assignments;
create policy "assignments: staff manage" on public.assignments for all using (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid()))) with check (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));

drop policy if exists "submissions: owner manage" on public.assignment_submissions;
create policy "submissions: owner manage" on public.assignment_submissions for all using (student_id = auth.uid() or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.assignments a join public.courses c on c.id = a.course_id where a.id = assignment_id and c.instructor_id = auth.uid()))) with check (student_id = auth.uid() or public.is_admin());
