-- Lambo Code Academy — Migration 008: admin-controlled homepage featured courses

alter table public.courses add column if not exists is_featured boolean not null default false;
create index if not exists courses_featured_status_idx on public.courses(is_featured, status);
