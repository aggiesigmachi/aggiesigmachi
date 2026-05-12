-- Reviewed fix for rush_team RLS.
--
-- This IS a database-changing migration. Review before running.
--
-- Goal:
-- - Let the public read rush team members.
-- - Let owner/admin/exec/rush_chair users manage rush team members.
-- - Stop unrestricted authenticated writes/deletes.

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

alter table public.rush_team enable row level security;

drop policy if exists "Authed delete rush team" on public.rush_team;
drop policy if exists "Authed update rush team" on public.rush_team;
drop policy if exists "Authed write rush team" on public.rush_team;
drop policy if exists "Public read rush team" on public.rush_team;
drop policy if exists "rush_team_public_read" on public.rush_team;
drop policy if exists "rush_team_admin_insert" on public.rush_team;
drop policy if exists "rush_team_admin_update" on public.rush_team;
drop policy if exists "rush_team_admin_delete" on public.rush_team;

create policy "rush_team_public_read"
on public.rush_team
for select
to anon, authenticated
using (true);

create policy "rush_team_admin_insert"
on public.rush_team
for insert
to authenticated
with check (public.has_admin_role(array['exec', 'rush_chair']));

create policy "rush_team_admin_update"
on public.rush_team
for update
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']))
with check (public.has_admin_role(array['exec', 'rush_chair']));

create policy "rush_team_admin_delete"
on public.rush_team
for delete
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']));

commit;
