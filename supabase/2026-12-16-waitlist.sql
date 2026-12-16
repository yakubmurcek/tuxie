-- Tuxie waitlist. Lives in its own schema so it can share a Supabase project without touching other tables.
-- Client roles cannot read or write the table; they can only call public.tuxie_waitlist_join
-- (in public so no extra schema has to be exposed through the API).
create schema if not exists tuxie;

create table if not exists tuxie.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and position('@' in email) > 1 and char_length(email) <= 254),
  notice_version text not null check (char_length(notice_version) between 1 and 32), -- privacy notice seen when joining
  source text not null default 'web' check (char_length(source) <= 40),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
alter table tuxie.waitlist enable row level security;
revoke all on tuxie.waitlist from anon, authenticated;

-- Inserts once per address. A repeat join changes nothing (an unsubscribed person stays unsubscribed)
-- and returns the same answer, so nobody can probe who is on the list.
create or replace function public.tuxie_waitlist_join(p_email text, p_notice_version text, p_source text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into tuxie.waitlist (email, notice_version, source)
  values (lower(trim(p_email)), p_notice_version, coalesce(nullif(p_source, ''), 'web'))
  on conflict (email) do nothing;
end $$;

revoke all on function public.tuxie_waitlist_join(text, text, text) from public, anon, authenticated;
grant execute on function public.tuxie_waitlist_join(text, text, text) to anon;
