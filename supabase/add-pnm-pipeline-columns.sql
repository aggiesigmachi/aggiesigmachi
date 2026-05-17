-- Optional PNM pipeline columns for the recruitment admin portal.
--
-- This migration enables the "Going to Bid", "Bidded", bid date, and bid
-- status fields in /admin/recruitment.
--
-- It is safe to run more than once:
-- - every column is added with `if not exists`
-- - old category/bid status constraints are replaced with the current values

alter table public.pnm_submissions
  add column if not exists hometown_city text,
  add column if not exists category text,
  add column if not exists bid_date date,
  add column if not exists bid_status text,
  add column if not exists notes text;

alter table public.pnm_submissions
  drop constraint if exists pnm_submissions_category_check;

alter table public.pnm_submissions
  add constraint pnm_submissions_category_check
  check (category is null or category in ('good', 'bad', 'going_to_bid', 'bidded'));

alter table public.pnm_submissions
  drop constraint if exists pnm_submissions_bid_status_check;

alter table public.pnm_submissions
  add constraint pnm_submissions_bid_status_check
  check (bid_status is null or bid_status in ('accepted', 'denied', 'still_deciding'));

alter table public.pnm_submissions
  drop constraint if exists pnm_submissions_hometown_city_check;

alter table public.pnm_submissions
  add constraint pnm_submissions_hometown_city_check
  check (hometown_city is null or length(btrim(hometown_city)) between 2 and 80);
