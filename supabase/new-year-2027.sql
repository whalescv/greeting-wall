-- Additive setup; does not modify Christmas tables, records or policies.
begin;
create table if not exists public.new_year_greetings (
 id uuid primary key default gen_random_uuid(),
 sender_name text not null check (char_length(btrim(sender_name)) between 1 and 70),
 recipient_name text not null check (char_length(btrim(recipient_name)) between 1 and 100),
 message text not null check (char_length(btrim(message)) between 1 and 1200),
 is_anonymous boolean not null default false,
 created_at timestamptz not null default now(),
 shared_at timestamptz
);
create index if not exists new_year_greetings_order on public.new_year_greetings(created_at desc,id desc);
alter table public.new_year_greetings enable row level security;
revoke all on public.new_year_greetings from public,anon,authenticated;
grant select,insert,update,delete on public.new_year_greetings to service_role;
commit;
-- No public policies: only the trusted server can access this table.
-- The existing greeting_admins table and rate-limiting RPC are reused.
