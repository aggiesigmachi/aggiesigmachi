-- Adds hometown city to recruitment interest submissions.
--
-- This is intentionally nullable so existing submissions remain valid.
-- The public form and API require this value for new submissions.

alter table public.pnm_submissions
  add column if not exists hometown_city text;

alter table public.pnm_submissions
  drop constraint if exists pnm_submissions_hometown_city_check;

alter table public.pnm_submissions
  add constraint pnm_submissions_hometown_city_check
  check (hometown_city is null or length(btrim(hometown_city)) between 2 and 80);
