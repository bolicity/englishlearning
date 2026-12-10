create schema if not exists chinese_v4_private;
revoke all on schema chinese_v4_private from public, anon, authenticated;
create table if not exists chinese_v4_private.settings (id boolean primary key default true check(id), secret_hash text not null);
create table if not exists public.chinese_v4_records (
 kind text not null, learner text not null, id text not null, value jsonb not null,
 created_at timestamptz not null default now(), primary key(kind,learner,id),
 check (length(learner)=64), check (octet_length(value::text) <= 100000)
);
alter table public.chinese_v4_records enable row level security;
revoke all on public.chinese_v4_records from public, anon, authenticated;
-- A server-only capability protects this RPC; the capability is never included in browser assets.
create or replace function public.chinese_v4_gateway(p_secret text,p_action text,p_learner text,p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v jsonb; n integer; key_id text;
begin
 if not exists(select 1 from chinese_v4_private.settings where secret_hash=encode(extensions.digest(p_secret,'sha256'),'hex')) then
  raise exception 'unauthorized';
 end if;
 if length(p_learner)<>64 or p_learner !~ '^[a-f0-9]+$' then raise exception 'invalid learner'; end if;
 if p_action='get' then
  select value into v from public.chinese_v4_records where kind=p_data->>'kind' and learner=p_learner and id=p_data->>'id'; return v;
 elsif p_action='list' then
  select coalesce(jsonb_agg(value order by created_at),'[]'::jsonb) into v from public.chinese_v4_records where kind=p_data->>'kind' and learner=p_learner; return v;
 elsif p_action='save' then
  if p_data->>'kind' not in ('attempt','session','test-result','submission','pending-score','assistance') then raise exception 'invalid kind';end if;
  insert into public.chinese_v4_records(kind,learner,id,value) values(p_data->>'kind',p_learner,p_data->>'id',p_data->'value') on conflict do nothing;
  select value into v from public.chinese_v4_records where kind=p_data->>'kind' and learner=p_learner and id=p_data->>'id';return v;
 elsif p_action='limit' then
  key_id:=coalesce(p_data->>'scope','score')||':'||to_char(now() at time zone 'UTC','YYYY-MM-DD-HH24');
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_learner||key_id,0));
  select coalesce((value->>'count')::integer,0) into n from public.chinese_v4_records where kind='limit' and learner=p_learner and id=key_id;
  n:=coalesce(n,0);
  if n>=(p_data->>'max')::integer then raise exception 'RATE_LIMIT';end if;
  insert into public.chinese_v4_records(kind,learner,id,value) values('limit',p_learner,key_id,jsonb_build_object('count',n+1)) on conflict(kind,learner,id) do update set value=excluded.value;
  return 'true'::jsonb;
 end if;
 raise exception 'invalid action';
end $$;
revoke all on function public.chinese_v4_gateway(text,text,text,jsonb) from public, authenticated;
grant execute on function public.chinese_v4_gateway(text,text,text,jsonb) to anon;
