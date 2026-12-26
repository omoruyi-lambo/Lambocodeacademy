-- Lambo Code Academy — Migration 011: assignments, quizzes and assessment security

alter table public.assignments add column if not exists module_id uuid references public.course_modules(id) on delete set null;
alter table public.assignments add column if not exists max_marks numeric(10,2) not null default 100 check (max_marks > 0);
alter table public.assignments add column if not exists submission_types jsonb not null default '["text"]'::jsonb;
alter table public.assignments add column if not exists is_published boolean not null default false;
alter table public.assignments add column if not exists is_archived boolean not null default false;

alter table public.assignment_submissions add column if not exists submission_url text;
alter table public.assignment_submissions add column if not exists file_path text;
alter table public.assignment_submissions add column if not exists file_name text;
alter table public.assignment_submissions add column if not exists marks numeric(10,2) check (marks is null or marks >= 0);
alter table public.assignment_submissions add column if not exists reviewed_by uuid references public.profiles(id) on delete set null;
alter table public.assignment_submissions add column if not exists reviewed_at timestamptz;
alter table public.assignment_submissions drop constraint if exists assignment_submissions_status_check;
alter table public.assignment_submissions add constraint assignment_submissions_status_check check (status in ('submitted', 'under_review', 'resubmission_required', 'graded'));

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.course_modules(id) on delete set null, title text not null, description text not null default '',
  time_limit_minutes integer check (time_limit_minutes is null or time_limit_minutes > 0), passing_score numeric(5,2) not null default 50 check (passing_score between 0 and 100),
  max_attempts integer not null default 1 check (max_attempts > 0), is_published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question text not null, question_type text not null check (question_type in ('multiple_choice','multiple_select','true_false','short_answer')),
  marks numeric(10,2) not null default 1 check (marks > 0), question_order integer not null check (question_order > 0), unique (quiz_id, question_order)
);
create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(), question_id uuid not null references public.quiz_questions(id) on delete cascade,
  option_text text not null, option_order integer not null check (option_order > 0), unique (question_id, option_order)
);
create table if not exists public.quiz_answer_keys (
  id uuid primary key default gen_random_uuid(), question_id uuid not null references public.quiz_questions(id) on delete cascade,
  option_id uuid references public.quiz_options(id) on delete cascade, answer_text text, unique (question_id, option_id)
);
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade, student_id uuid not null references public.profiles(id) on delete cascade,
  attempt_number integer not null, started_at timestamptz not null default now(), submitted_at timestamptz, score numeric(10,2), percentage numeric(5,2), status text not null default 'in_progress' check (status in ('in_progress','submitted','graded','expired')), unique (quiz_id, student_id, attempt_number)
);
create table if not exists public.quiz_answers (
  id uuid primary key default gen_random_uuid(), attempt_id uuid not null references public.quiz_attempts(id) on delete cascade, question_id uuid not null references public.quiz_questions(id) on delete cascade,
  selected_option_ids uuid[] not null default '{}', answer_text text, marks_awarded numeric(10,2), is_correct boolean, unique (attempt_id, question_id)
);
create index if not exists quizzes_course_idx on public.quizzes(course_id);
create index if not exists quiz_questions_quiz_idx on public.quiz_questions(quiz_id, question_order);
create index if not exists quiz_attempts_student_idx on public.quiz_attempts(student_id, quiz_id);

drop policy if exists "assignments: enrolled or staff read" on public.assignments;
create policy "assignments: enrolled or staff read" on public.assignments for select using (((is_published and not is_archived) and exists (select 1 from public.enrollments e where e.course_id = assignments.course_id and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed'))) or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));

drop policy if exists "submissions: owner manage" on public.assignment_submissions;
create policy "submissions: owner manage" on public.assignment_submissions for all using (student_id = auth.uid() or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.assignments a join public.courses c on c.id = a.course_id where a.id = assignment_id and c.instructor_id = auth.uid()))) with check (student_id = auth.uid() or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.assignments a join public.courses c on c.id = a.course_id where a.id = assignment_id and c.instructor_id = auth.uid())));

alter table public.quizzes enable row level security; alter table public.quiz_questions enable row level security; alter table public.quiz_options enable row level security; alter table public.quiz_answer_keys enable row level security; alter table public.quiz_attempts enable row level security; alter table public.quiz_answers enable row level security;

drop policy if exists "quizzes: enrolled read published" on public.quizzes;
create policy "quizzes: enrolled read published" on public.quizzes for select using (public.is_admin() or (is_published and exists (select 1 from public.enrollments e where e.course_id = quizzes.course_id and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed'))) or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));
drop policy if exists "quizzes: staff manage" on public.quizzes;
create policy "quizzes: staff manage" on public.quizzes for all using (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid()))) with check (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = auth.uid())));
drop policy if exists "quiz questions: authorised read" on public.quiz_questions;
create policy "quiz questions: authorised read" on public.quiz_questions for select using (exists (select 1 from public.quizzes q where q.id = quiz_id and (public.is_admin() or (q.is_published and exists (select 1 from public.enrollments e where e.course_id = q.course_id and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed'))) or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = q.course_id and c.instructor_id = auth.uid())))));
drop policy if exists "quiz options: authorised read" on public.quiz_options;
create policy "quiz options: authorised read" on public.quiz_options for select using (exists (select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id where qq.id = question_id and (public.is_admin() or (q.is_published and exists (select 1 from public.enrollments e where e.course_id = q.course_id and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed'))) or (public.is_instructor_or_admin() and exists (select 1 from public.courses c where c.id = q.course_id and c.instructor_id = auth.uid())))));
drop policy if exists "quiz keys: staff only" on public.quiz_answer_keys;
create policy "quiz keys: staff only" on public.quiz_answer_keys for all using (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id join public.courses c on c.id = q.course_id where qq.id = question_id and c.instructor_id = auth.uid()))) with check (public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id join public.courses c on c.id = q.course_id where qq.id = question_id and c.instructor_id = auth.uid())));
drop policy if exists "quiz attempts: owner or staff" on public.quiz_attempts;
create policy "quiz attempts: owner or staff" on public.quiz_attempts for select using (student_id = auth.uid() or public.is_admin() or (public.is_instructor_or_admin() and exists (select 1 from public.quizzes q join public.courses c on c.id = q.course_id where q.id = quiz_id and c.instructor_id = auth.uid())));
create policy "quiz attempts: owner insert" on public.quiz_attempts for insert with check (student_id = auth.uid() and exists (select 1 from public.quizzes q join public.enrollments e on e.course_id = q.course_id where q.id = quiz_id and q.is_published and e.student_id = auth.uid() and e.enrollment_status in ('enrolled','completed')));
create policy "quiz attempts: owner update" on public.quiz_attempts for update using (student_id = auth.uid()) with check (student_id = auth.uid());
drop policy if exists "quiz answers: owner or staff" on public.quiz_answers;
create policy "quiz answers: owner or staff" on public.quiz_answers for all using (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and (a.student_id = auth.uid() or public.is_admin() or public.is_instructor_or_admin()))) with check (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.student_id = auth.uid()));
