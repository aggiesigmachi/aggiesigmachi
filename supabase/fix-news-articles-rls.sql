-- Reviewed fix for news_articles RLS.
--
-- This IS a database-changing migration. Review before running.
--
-- Goal:
-- - Let the public read only published news articles.
-- - Let owner/admin/exec/pr users manage news articles.
-- - Stop unrestricted public or authenticated writes.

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

alter table public.news_articles enable row level security;

drop policy if exists "Public read news" on public.news_articles;
drop policy if exists "Public read articles" on public.news_articles;
drop policy if exists "Published articles are public" on public.news_articles;
drop policy if exists "Authed write news" on public.news_articles;
drop policy if exists "Authed update news" on public.news_articles;
drop policy if exists "Authed delete news" on public.news_articles;
drop policy if exists "news_public_read" on public.news_articles;
drop policy if exists "news_admin_insert" on public.news_articles;
drop policy if exists "news_admin_update" on public.news_articles;
drop policy if exists "news_admin_delete" on public.news_articles;

create policy "news_public_read"
on public.news_articles
for select
to anon, authenticated
using (
  is_published = true
  or public.has_admin_role(array['exec', 'pr'])
);

create policy "news_admin_insert"
on public.news_articles
for insert
to authenticated
with check (public.has_admin_role(array['exec', 'pr']));

create policy "news_admin_update"
on public.news_articles
for update
to authenticated
using (public.has_admin_role(array['exec', 'pr']))
with check (public.has_admin_role(array['exec', 'pr']));

create policy "news_admin_delete"
on public.news_articles
for delete
to authenticated
using (public.has_admin_role(array['exec', 'pr']));

commit;
