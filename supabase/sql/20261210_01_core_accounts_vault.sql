-- Letter core: owner, connected mail accounts, OAuth state, provider tokens in Supabase Vault.
-- Same security pattern as Daylight: row security on everything, browsers never read secrets,
-- OAuth (MCP) clients are refused on every table by restrictive policies, owner actions are re-checked in the database.
-- Safe to run more than once.

-- ---- owner (a private one-person app: exactly the accounts listed here are the owner) ----
create table if not exists public.letter_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.letter_owners enable row level security;
revoke all on public.letter_owners from public, anon, authenticated;

-- true only for a signed-in owner using Letter itself (never for an OAuth/MCP client token)
create or replace function public.letter_is_owner()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null
     and coalesce(auth.jwt() ->> 'client_id', '') = ''
     and exists (select 1 from public.letter_owners o where o.user_id = auth.uid())
$$;
revoke all on function public.letter_is_owner() from public, anon;
grant execute on function public.letter_is_owner() to authenticated;

-- ---- connected mail accounts (Gmail / Outlook). Token lives in Vault; only its id is kept here, hidden from browsers. ----
create table if not exists public.mail_accounts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  provider         text not null check (provider in ('gmail','outlook')),
  email            text not null,
  display_name     text,
  avatar_url       text,
  status           text not null default 'connected' check (status in ('connected','reconnect','disconnected')),
  last_error       text,
  scopes           text[] not null default '{}',
  token_secret_id  uuid,
  token_expires_at timestamptz,
  last_refresh_at  timestamptz,
  last_sync_at     timestamptz,
  connected_at     timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, provider, email)
);
create index if not exists mail_accounts_user_idx on public.mail_accounts (user_id);
alter table public.mail_accounts enable row level security;
revoke all on public.mail_accounts from public, anon, authenticated;
-- the owner can list their accounts (never token_secret_id); changes go through the Edge Functions (service role)
grant select (id, user_id, provider, email, display_name, avatar_url, status, last_error, scopes,
              token_expires_at, last_refresh_at, last_sync_at, connected_at, updated_at)
  on public.mail_accounts to authenticated;
drop policy if exists mail_accounts_self_select on public.mail_accounts;
drop policy if exists mail_accounts_no_oauth on public.mail_accounts;
create policy mail_accounts_self_select on public.mail_accounts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy mail_accounts_no_oauth on public.mail_accounts as restrictive for all to authenticated
  using ((select auth.jwt() ->> 'client_id') is null) with check ((select auth.jwt() ->> 'client_id') is null);

-- ---- OAuth state for provider sign-in (CSRF + PKCE). Service role only. ----
create table if not exists public.mail_oauth_states (
  state         text primary key,
  user_id       uuid not null references auth.users(id) on delete cascade,
  provider      text not null check (provider in ('gmail','outlook')),
  code_verifier text not null,
  return_to     text,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null default now() + interval '10 minutes'
);
alter table public.mail_oauth_states enable row level security;
revoke all on public.mail_oauth_states from public, anon, authenticated;

-- ---- Vault helpers: service role only (Edge Functions). Tokens are decrypted only at the moment of use. ----
create or replace function public.letter_store_tokens(p_account_id uuid, p_tokens jsonb, p_expires_at timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare v_secret uuid;
begin
  select token_secret_id into v_secret from public.mail_accounts where id = p_account_id for update;
  if not found then raise exception 'Unknown account'; end if;
  if v_secret is not null and exists (select 1 from vault.secrets where id = v_secret) then
    perform vault.update_secret(v_secret, p_tokens::text);
  else
    v_secret := vault.create_secret(p_tokens::text, 'letter_mail_' || p_account_id::text, 'Letter provider tokens');
  end if;
  update public.mail_accounts
     set token_secret_id = v_secret, token_expires_at = p_expires_at, last_refresh_at = now(),
         status = 'connected', last_error = null, updated_at = now()
   where id = p_account_id;
end $$;

create or replace function public.letter_read_tokens(p_account_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select s.decrypted_secret::jsonb
    from public.mail_accounts a join vault.decrypted_secrets s on s.id = a.token_secret_id
   where a.id = p_account_id
$$;

create or replace function public.letter_delete_tokens(p_account_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_secret uuid;
begin
  select token_secret_id into v_secret from public.mail_accounts where id = p_account_id for update;
  if v_secret is not null then delete from vault.secrets where id = v_secret; end if;
  update public.mail_accounts set token_secret_id = null, token_expires_at = null, updated_at = now() where id = p_account_id;
end $$;

-- a broken token: Settings shows "Reconnect", never a silent empty inbox
create or replace function public.letter_mark_reconnect(p_account_id uuid, p_error text)
returns void language sql security definer set search_path = '' as $$
  update public.mail_accounts set status = 'reconnect', last_error = left(coalesce(p_error,'Sign-in expired'), 300), updated_at = now()
   where id = p_account_id
$$;

revoke all on function public.letter_store_tokens(uuid, jsonb, timestamptz) from public, anon, authenticated;
revoke all on function public.letter_read_tokens(uuid) from public, anon, authenticated;
revoke all on function public.letter_delete_tokens(uuid) from public, anon, authenticated;
revoke all on function public.letter_mark_reconnect(uuid, text) from public, anon, authenticated;
grant execute on function public.letter_store_tokens(uuid, jsonb, timestamptz) to service_role;
grant execute on function public.letter_read_tokens(uuid) to service_role;
grant execute on function public.letter_delete_tokens(uuid) to service_role;
grant execute on function public.letter_mark_reconnect(uuid, text) to service_role;

notify pgrst, 'reload schema';
