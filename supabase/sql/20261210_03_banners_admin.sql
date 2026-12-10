-- Letter announcement banners + owner Admin RPCs.
-- Copied from Daylight's banner system (20261125_admin_dashboard.sql, 20261205_landing_banner.sql, 20261213_banner_placement.sql):
-- a banners table nobody can touch directly, a narrow public function that returns only active banners, and owner-only
-- security-definer functions that re-check the owner on every call. Adapted for Letter: an explicit `active` flag and a
-- placement of 'app' (signed in), 'signin' (signed-out screen) or 'both'. Safe to run more than once.

create table if not exists public.banners (
  id         uuid primary key default gen_random_uuid(),
  body       text not null check (char_length(body) between 1 and 200),
  color      text not null check (color ~ '^#[0-9A-F]{6}$'),
  link       text check (link is null or (char_length(link) <= 500 and link ~* '^https?://[^[:space:]]+$')),
  placement  text not null default 'app' check (placement in ('app','signin','both')),
  active     boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.banners enable row level security;
revoke all on public.banners from public, anon, authenticated;
grant all on public.banners to service_role;

-- public: only ACTIVE banners for where the visitor is (signed out -> signin/both, signed in -> app/both). Text, link, color only.
create or replace function public.letter_active_banners()
returns table(id uuid, body text, color text, link text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select b.id, b.body, b.color, b.link, b.updated_at
    from public.banners b
   where b.active
     and (b.placement = 'both' or b.placement = case when auth.uid() is null then 'signin' else 'app' end)
   order by b.created_at desc
   limit 5
$$;
revoke all on function public.letter_active_banners() from public;
grant execute on function public.letter_active_banners() to anon, authenticated;

create or replace function public.letter_admin_list_banners()
returns table(id uuid, body text, color text, link text, placement text, active boolean, created_at timestamptz, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can do this'; end if;
  return query select b.id, b.body, b.color, b.link, b.placement, b.active, b.created_at, b.updated_at
    from public.banners b order by b.created_at desc limit 100;
end $$;

-- create (p_id null) or edit a banner
create or replace function public.letter_admin_save_banner(p_id uuid, p_body text, p_color text, p_link text default null,
  p_placement text default 'app', p_active boolean default true)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_body text := btrim(coalesce(p_body, ''));
  v_color text := upper(btrim(coalesce(p_color, '')));
  v_link text := nullif(btrim(coalesce(p_link, '')), '');
  v_place text := coalesce(p_placement, 'app');
  v_id uuid;
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can post banners'; end if;
  if char_length(v_body) < 1 or char_length(v_body) > 200 then raise exception 'Banner text must be 1 to 200 characters'; end if;
  if v_color !~ '^#[0-9A-F]{6}$' then raise exception 'Pick a banner color'; end if;
  if v_link is not null and (char_length(v_link) > 500 or v_link !~* '^https?://[^[:space:]]+$') then raise exception 'The link must start with http:// or https://'; end if;
  if v_place not in ('app','signin','both') then raise exception 'Pick where the banner shows'; end if;
  if p_id is null then
    insert into public.banners (body, color, link, placement, active, created_by)
      values (v_body, v_color, v_link, v_place, coalesce(p_active, true), auth.uid()) returning id into v_id;
    return jsonb_build_object('saved', true, 'id', v_id);
  end if;
  update public.banners set body = v_body, color = v_color, link = v_link, placement = v_place,
         active = coalesce(p_active, active), updated_at = now() where id = p_id returning id into v_id;
  return jsonb_build_object('saved', v_id is not null, 'id', v_id);
end $$;

create or replace function public.letter_admin_set_banner_active(p_id uuid, p_active boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can do this'; end if;
  update public.banners set active = coalesce(p_active, false), updated_at = now() where id = p_id;
  return jsonb_build_object('updated', found);
end $$;

create or replace function public.letter_admin_delete_banner(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can remove banners'; end if;
  delete from public.banners where id = p_id;
  return jsonb_build_object('deleted', found);
end $$;

-- send approvals: Joey can reject a request (approving = sending, which goes through the mail Edge Function)
create or replace function public.letter_admin_reject_send(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can do this'; end if;
  update public.mcp_send_requests set status = 'rejected', decided_at = now()
   where id = p_id and user_id = auth.uid() and status = 'pending';
  return jsonb_build_object('rejected', found);
end $$;

-- danger zone, step 2 (after the Edge Function revoked every provider token): delete Letter's stored mail data
create or replace function public.letter_admin_delete_mail_data()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_live int; v_req int; v_aud int; v_acc int;
begin
  if not public.letter_is_owner() then raise exception 'Only the owner can do this'; end if;
  select count(*) into v_live from public.mail_accounts where user_id = auth.uid() and token_secret_id is not null;
  if v_live > 0 then raise exception 'Revoke the provider tokens first'; end if;
  delete from public.mcp_send_requests where user_id = auth.uid(); get diagnostics v_req = row_count;
  delete from public.mcp_audit where user_id = auth.uid(); get diagnostics v_aud = row_count;
  delete from public.mail_accounts where user_id = auth.uid(); get diagnostics v_acc = row_count;
  delete from public.mail_oauth_states where user_id = auth.uid();
  return jsonb_build_object('deleted', true, 'accounts', v_acc, 'send_requests', v_req, 'audit_rows', v_aud);
end $$;

revoke all on function public.letter_admin_list_banners() from public, anon;
revoke all on function public.letter_admin_save_banner(uuid, text, text, text, text, boolean) from public, anon;
revoke all on function public.letter_admin_set_banner_active(uuid, boolean) from public, anon;
revoke all on function public.letter_admin_delete_banner(uuid) from public, anon;
revoke all on function public.letter_admin_reject_send(uuid) from public, anon;
revoke all on function public.letter_admin_delete_mail_data() from public, anon;
grant execute on function public.letter_admin_list_banners() to authenticated;
grant execute on function public.letter_admin_save_banner(uuid, text, text, text, text, boolean) to authenticated;
grant execute on function public.letter_admin_set_banner_active(uuid, boolean) to authenticated;
grant execute on function public.letter_admin_delete_banner(uuid) to authenticated;
grant execute on function public.letter_admin_reject_send(uuid) to authenticated;
grant execute on function public.letter_admin_delete_mail_data() to authenticated;

notify pgrst, 'reload schema';
