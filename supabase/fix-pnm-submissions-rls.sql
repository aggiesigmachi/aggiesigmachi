-- Reviewed fix for pnm_submissions RLS.
--
-- This IS a database-changing migration. Do not run it until you have reviewed
-- the current policies and confirmed the website uses /api/submit-interest for
-- public form submissions.
--
-- Goal:
-- - Stop any signed-in Google user from reading/updating PNM submissions.
-- - Stop public direct inserts so submissions must pass through the server API.
-- - Allow owner/admin/exec/rush_chair users to read/update submissions.
-- - Keep deletes server-only through the protected service-role API.

begin;

create or replace function public.current_admin_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.has_admin_role(required_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_admin_role() = any(required_roles), false)
    or coalesce(public.current_admin_role() in ('owner', 'admin'), false)
$$;

revoke all on function public.current_admin_role() from public;
revoke all on function public.has_admin_role(text[]) from public;
grant execute on function public.current_admin_role() to authenticated;
grant execute on function public.has_admin_role(text[]) to authenticated;

alter table public.pnm_submissions enable row level security;

drop policy if exists "Authed users read submissions" on public.pnm_submissions;
drop policy if exists "Authed users update submissions" on public.pnm_submissions;
drop policy if exists "Public insert submissions" on public.pnm_submissions;
drop policy if exists "pnm_admin_select" on public.pnm_submissions;
drop policy if exists "pnm_admin_update" on public.pnm_submissions;

create policy "pnm_admin_select"
on public.pnm_submissions
for select
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']));

create policy "pnm_admin_update"
on public.pnm_submissions
for update
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']))
with check (public.has_admin_role(array['exec', 'rush_chair']));

commit;
