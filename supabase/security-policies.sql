-- Safe Supabase security audit for the Sigma Chi website.
--
-- This file is intentionally READ-ONLY.
-- It does not create functions, enable RLS, drop policies, create policies,
-- update rows, delete rows, or change permissions.
--
-- Use this in Supabase SQL Editor before deployment to inspect the current
-- security posture. If you decide to apply RLS policy changes later, do that
-- in a reviewed migration after confirming the existing production policies.

-- 1. Check whether expected tables exist and whether RLS is enabled.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'profiles',
    'admin_invites',
    'pnm_submissions',
    'content_blocks',
    'rush_events',
    'rush_team',
    'brothers',
    'news_articles'
  )
order by c.relname;

-- 2. List existing RLS policies without changing them.
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in (
    'profiles',
    'admin_invites',
    'pnm_submissions',
    'content_blocks',
    'rush_events',
    'rush_team',
    'brothers',
    'news_articles'
  )
order by tablename, policyname;

-- 3. Check whether helper functions already exist.
select
  n.nspname as schema_name,
  p.proname as function_name,
  pg_get_function_arguments(p.oid) as arguments,
  pg_get_function_result(p.oid) as return_type,
  p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('current_admin_role', 'has_admin_role')
order by p.proname;

-- 4. Check current roles in profiles, if the table exists.
select
  role,
  count(*) as user_count
from public.profiles
group by role
order by role;

-- 5. Check pending admin invites, if the table exists.
select
  role,
  count(*) as invite_count
from public.admin_invites
group by role
order by role;

-- 6. Check table grants that allow anon/authenticated direct access.
select
  grantee,
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated')
  and table_name in (
    'profiles',
    'admin_invites',
    'pnm_submissions',
    'content_blocks',
    'rush_events',
    'rush_team',
    'brothers',
    'news_articles'
  )
order by table_name, grantee, privilege_type;
