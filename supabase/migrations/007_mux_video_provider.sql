-- Mux is the academy's zero-cost starting provider.
alter table public.lesson_videos drop constraint if exists lesson_videos_provider_check;
alter table public.lesson_videos add constraint lesson_videos_provider_check check (provider = 'mux');
