-- Lone Star client identities are intentionally separate from CRM staff.
create table public.ls_client_grants (
  customer_id uuid primary key references public.customers(id) on delete cascade,
  email text not null check(email=lower(trim(email))),
  granted_by uuid not null,
  granted_at timestamptz not null default now()
);
create index ls_client_grants_email on public.ls_client_grants(email);
create table public.ls_client_accounts (
  email text primary key check(email=lower(trim(email))),
  password_digest text,
  otp_digest text,
  otp_until timestamptz,
  session_digest text unique,
  session_until timestamptz
);
create table public.ls_client_limits (
  bucket text primary key,
  expires timestamptz not null,
  requests int not null
);
create index ls_client_limits_expires on public.ls_client_limits(expires);
alter table public.ls_client_grants enable row level security;
alter table public.ls_client_accounts enable row level security;
alter table public.ls_client_limits enable row level security;
revoke all on public.ls_client_grants, public.ls_client_accounts, public.ls_client_limits from public,anon,authenticated;
grant select,insert,update,delete on public.ls_client_grants, public.ls_client_accounts, public.ls_client_limits to service_role;

create function public.ls_client_attempt(key_hash text, max_calls int, window_seconds int)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n int;
begin
  delete from public.ls_client_limits where expires <= now();
  insert into public.ls_client_limits as limits(bucket,expires,requests)
  values (key_hash,now()+make_interval(secs=>window_seconds),1)
  on conflict(bucket) do update set requests=limits.requests+1
  returning requests into n;
  return n<=max_calls;
end $$;
revoke all on function public.ls_client_attempt(text,int,int) from public,anon,authenticated;
grant execute on function public.ls_client_attempt(text,int,int) to service_role;
