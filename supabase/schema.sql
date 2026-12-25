-- Run once in a new Supabase project. No member database is needed.
begin;
create table public.greetings (
 id uuid primary key default gen_random_uuid(),
 sender_name text not null check (char_length(btrim(sender_name)) between 1 and 70),
 recipient_name text not null check (char_length(btrim(recipient_name)) between 1 and 100),
 message text not null check (char_length(btrim(message)) between 3 and 360),
 is_anonymous boolean not null default false,
 public_sender_name text generated always as (case when is_anonymous then null else sender_name end) stored,
 card_template text not null check (card_template in ('evergreen','ivory','wine','tree','candy','midnight','holly','retro','nativity','frost')),
 approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
 is_featured boolean not null default false,
 created_at timestamptz not null default now(),
 target text not null default 'individual' check (target in ('individual','multiple','family')),
 edition text not null default 'christmas-2026' check (char_length(edition) between 1 and 60),
 check (not is_featured or approval_status = 'approved')
);
create index greetings_public_order on public.greetings (edition, created_at desc, id desc) where approval_status='approved';
create index greetings_featured_order on public.greetings (edition, is_featured desc, created_at desc, id desc) where approval_status='approved';
create index greetings_moderation on public.greetings (edition, approval_status, created_at desc, id desc);
create table public.greeting_admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table public.greeting_rate_limits (bucket text not null, window_start timestamptz not null, hits integer not null default 1 check(hits > 0), primary key(bucket,window_start));
alter table public.greetings enable row level security;
alter table public.greeting_admins enable row level security;
alter table public.greeting_rate_limits enable row level security;
revoke all on public.greetings,public.greeting_admins,public.greeting_rate_limits from public,anon,authenticated;
-- Public API roles can read approved rows, but cannot select the private sender column, insert or moderate.
grant select (id,recipient_name,message,is_anonymous,public_sender_name,card_template,approval_status,is_featured,created_at,target,edition) on public.greetings to anon,authenticated;
create policy approved_greetings_only on public.greetings for select to anon,authenticated using (approval_status='approved');
grant select,insert,update,delete on public.greetings,public.greeting_admins,public.greeting_rate_limits to service_role;
-- Atomic fixed-window limiter. Only trusted server code can invoke it.
create function public.greeting_take_rate(p_bucket text,p_limit integer,p_minutes integer) returns boolean language plpgsql security invoker set search_path='' as $$
declare w timestamptz; n integer;
begin
 if p_limit<1 or p_minutes<1 or p_minutes>1440 or char_length(p_bucket)>160 then return false; end if;
 w:=to_timestamp(floor(extract(epoch from now())/(p_minutes*60))*(p_minutes*60));
 insert into public.greeting_rate_limits(bucket,window_start,hits) values(p_bucket,w,1)
 on conflict(bucket,window_start) do update set hits=public.greeting_rate_limits.hits+1 where public.greeting_rate_limits.hits<p_limit returning hits into n;
 -- bounded retention for hashed rate-limit identifiers; no raw IP is stored.
 delete from public.greeting_rate_limits where window_start<now()-interval '2 days';
 return n is not null;
end;$$;
revoke all on function public.greeting_take_rate(text,integer,integer) from public,anon,authenticated;
grant execute on function public.greeting_take_rate(text,integer,integer) to service_role;
commit;
-- After creating an Auth user in the dashboard, run separately:
-- insert into public.greeting_admins(user_id) values ('YOUR-AUTH-USER-UUID');
