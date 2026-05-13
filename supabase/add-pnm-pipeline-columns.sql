-- Optional PNM pipeline columns for the recruitment admin portal.
--
-- This migration enables the "Going to Bid", "Bidded", bid date, and bid
-- status fields in /admin/recruitment.
--
-- It is safe to run more than once because every column is added with
-- `if not exists`.

alter table public.pnm_submissions
  add column if not exists category text,
  add column if not exists bid_date date,
  add column if not exists bid_status text,
  add column if not exists notes text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'pnm_submissions_category_check'
      and conrelid = 'public.pnm_submissions'::regclass
  ) then
    alter table public.pnm_submissions
      add constraint pnm_submissions_category_check
      check (category is null or category in ('good', 'bad', 'going_to_bid', 'bidded'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'pnm_submissions_bid_status_check'
      and conrelid = 'public.pnm_submissions'::regclass
  ) then
    alter table public.pnm_submissions
      add constraint pnm_submissions_bid_status_check
      check (bid_status is null or bid_status in ('accepted', 'denied', 'still_deciding'));
  end if;
end $$;
