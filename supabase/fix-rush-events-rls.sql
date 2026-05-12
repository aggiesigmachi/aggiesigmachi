-- Reviewed fix for rush_events RLS.
--
-- This IS a database-changing migration. Review before running.
--
-- Goal:
-- - Let the public read only published rush events.
-- - Let owner/admin/exec/rush_chair users manage rush events.
-- - Stop unrestricted authenticated reads/writes/deletes.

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

alter table public.rush_events enable row level security;

drop policy if exists "Authed delete events" on public.rush_events;
drop policy if exists "Authed read all events" on public.rush_events;
drop policy if exists "Authed update events" on public.rush_events;
drop policy if exists "Authed write events" on public.rush_events;
drop policy if exists "Public read published events" on public.rush_events;
drop policy if exists "rush_events_public_read" on public.rush_events;
drop policy if exists "rush_events_admin_insert" on public.rush_events;
drop policy if exists "rush_events_admin_update" on public.rush_events;
drop policy if exists "rush_events_admin_delete" on public.rush_events;

create policy "rush_events_public_read"
on public.rush_events
for select
to anon, authenticated
using (
  is_published = true
  or public.has_admin_role(array['exec', 'rush_chair'])
);

create policy "rush_events_admin_insert"
on public.rush_events
for insert
to authenticated
with check (public.has_admin_role(array['exec', 'rush_chair']));

create policy "rush_events_admin_update"
on public.rush_events
for update
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']))
with check (public.has_admin_role(array['exec', 'rush_chair']));

create policy "rush_events_admin_delete"
on public.rush_events
for delete
to authenticated
using (public.has_admin_role(array['exec', 'rush_chair']));

commit;
