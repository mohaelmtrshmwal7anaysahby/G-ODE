-- LOCAL TESTS ONLY. Recreates the small parts of Supabase that schema.sql relies on
-- (roles, auth.uid(), storage tables, pg_net, pg_cron) so the real schema.sql can be tested on a plain Postgres.
-- Never run this on the real Supabase project.
do $$ begin
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname='authenticator') then create role authenticator login noinherit; end if;
end $$;
grant anon, authenticated, service_role to authenticator;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists auth;
create table if not exists auth.users(id uuid primary key default gen_random_uuid(), email text unique, pw text);
create or replace function auth.jwt() returns jsonb language sql stable as
$$ select coalesce(nullif(current_setting('request.jwt.claims', true),''),'{}')::jsonb $$;
create or replace function auth.uid() returns uuid language sql stable as
$$ select nullif(auth.jwt()->>'sub','')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;

create schema if not exists storage;
create table if not exists storage.buckets(id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[], created_at timestamptz default now());
create table if not exists storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text, owner uuid, created_at timestamptz default now(), updated_at timestamptz default now(), metadata jsonb, unique(bucket_id,name));
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.objects, storage.buckets to anon, authenticated, service_role;

-- pg_net: requests are recorded; tests fill net._http_response themselves to play Telegram
create schema if not exists net;
create table if not exists net.http_request_queue(id bigserial primary key, url text, body jsonb, headers jsonb, created timestamptz default now());
create table if not exists net._http_response(id bigint primary key, status_code int, content text, timed_out bool, error_msg text, created timestamptz default now());
create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
returns bigint language sql as $$ insert into net.http_request_queue(url,body,headers) values(url,body,headers) returning id $$;

-- pg_cron: jobs are only recorded; tests call the functions directly
create schema if not exists cron;
create table if not exists cron.job(jobid bigserial primary key, jobname text unique, schedule text, command text);
create or replace function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as
$$ insert into cron.job(jobname,schedule,command) values(job_name,schedule,command)
   on conflict(jobname) do update set schedule=excluded.schedule, command=excluded.command returning jobid $$;
create or replace function cron.unschedule(job_name text) returns boolean language sql as
$$ with d as (delete from cron.job where jobname=job_name returning 1) select exists(select 1 from d) $$;
