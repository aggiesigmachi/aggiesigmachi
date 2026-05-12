-- Reviewed fix for content_blocks RLS.
--
-- This IS a database-changing migration. Review before running.
--
-- Goal:
-- - Keep public read access so the website can load editable content.
-- - Stop any signed-in Google user from editing site content.
-- - Allow owner/admin/exec/pr users to insert/update content blocks.
-- - Leave deletes blocked from the browser unless you add a reviewed delete policy.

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

alter table public.content_blocks enable row level security;

drop policy if exists "Authed update content" on public.content_blocks;
drop policy if exists "Authed write content" on public.content_blocks;
drop policy if exists "Public read content" on public.content_blocks;
drop policy if exists "content_public_read" on public.content_blocks;
drop policy if exists "content_admin_insert" on public.content_blocks;
drop policy if exists "content_admin_update" on public.content_blocks;

create policy "content_public_read"
on public.content_blocks
for select
to anon, authenticated
using (true);

create policy "content_admin_insert"
on public.content_blocks
for insert
to authenticated
with check (public.has_admin_role(array['exec', 'pr']));

create policy "content_admin_update"
on public.content_blocks
for update
to authenticated
using (public.has_admin_role(array['exec', 'pr']))
with check (public.has_admin_role(array['exec', 'pr']));

commit;
