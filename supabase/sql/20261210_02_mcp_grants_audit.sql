-- Letter MCP: grants, audit log, send approvals and the scoped tool RPC.
-- Copied from Daylight:
--   mcp_grants shape + RLS           <- 20261104_mcp_oauth_client_permissions.sql
--   anti-escalation policies         <- 20261104_mcp_grants_prevent_oauth_permission_escalation.sql
--   audit table shape + RLS          <- mcp_workspace_audit in 20261102_base_schema_mcp.sql
--   per-call server-side tool check  <- mcp_workspace_tool() in 20261104_mcp_oauth_scoped_workspace_rpc_fixed.sql
-- Adapted for mail: the RPC authorizes and audits every call; the Edge Function then talks to Gmail/Graph.
-- Safe to run more than once.

-- ---- grants (one per assistant: Claude, Muse, ...) ----
create table if not exists public.mcp_grants (
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  client_name text,
  can_read boolean not null default true,
  can_write boolean not null default false,
  can_delete boolean not null default false,
  allowed_tools text[],            -- null = every tool the read/write/delete level allows; otherwise only these
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id,client_id),
  constraint mcp_grants_permission_hierarchy check (
    (not can_delete or can_write) and (not can_write or can_read)
  ),
  constraint mcp_grants_known_tools check (allowed_tools is null or allowed_tools <@ array[
    'list_accounts','list_folders','search_messages','list_messages','get_message',
    'mark_read','mark_unread','add_label','remove_label','move_message','archive_message','untrash_message',
    'create_draft','request_send','trash_message']::text[])
);
alter table public.mcp_grants enable row level security;
revoke all on public.mcp_grants from anon;
grant select,insert,update,delete on public.mcp_grants to authenticated;
drop policy if exists mcp_grants_self_select on public.mcp_grants;
drop policy if exists mcp_grants_self_insert on public.mcp_grants;
drop policy if exists mcp_grants_self_update on public.mcp_grants;
drop policy if exists mcp_grants_self_delete on public.mcp_grants;
create policy mcp_grants_self_select on public.mcp_grants for select to authenticated using ((select auth.uid()) = user_id);
create policy mcp_grants_self_insert on public.mcp_grants for insert to authenticated with check ((select auth.uid()) = user_id);
create policy mcp_grants_self_update on public.mcp_grants for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy mcp_grants_self_delete on public.mcp_grants for delete to authenticated using ((select auth.uid()) = user_id);
-- anti-escalation (Daylight, verbatim): an OAuth client token can never create, widen or delete a grant
drop policy if exists mcp_grants_oauth_no_insert on public.mcp_grants;
drop policy if exists mcp_grants_oauth_no_update on public.mcp_grants;
drop policy if exists mcp_grants_oauth_no_delete on public.mcp_grants;
create policy mcp_grants_oauth_no_insert on public.mcp_grants as restrictive for insert to authenticated with check ((select auth.jwt() ->> 'client_id') is null);
create policy mcp_grants_oauth_no_update on public.mcp_grants as restrictive for update to authenticated using ((select auth.jwt() ->> 'client_id') is null) with check ((select auth.jwt() ->> 'client_id') is null);
create policy mcp_grants_oauth_no_delete on public.mcp_grants as restrictive for delete to authenticated using ((select auth.jwt() ->> 'client_id') is null);

-- ---- audit log: every MCP call (who, which tool, what it touched, when). Written by the RPCs below only. ----
create table if not exists public.mcp_audit (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  client_id   text,
  client_name text,
  tool        text not null,
  target_id   text,
  result      text,
  status      text not null default 'started' check (status in ('started','ok','error','refused')),
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists mcp_audit_user_idx on public.mcp_audit (user_id, created_at desc);
alter table public.mcp_audit enable row level security;
revoke all on public.mcp_audit from public, anon, authenticated;
grant select on public.mcp_audit to authenticated;
drop policy if exists mcp_audit_self_select on public.mcp_audit;
drop policy if exists mcp_audit_no_oauth on public.mcp_audit;
create policy mcp_audit_self_select on public.mcp_audit for select to authenticated
  using ((select auth.uid()) = user_id);
create policy mcp_audit_no_oauth on public.mcp_audit as restrictive for all to authenticated
  using ((select auth.jwt() ->> 'client_id') is null) with check ((select auth.jwt() ->> 'client_id') is null);

-- ---- send approvals: assistants can only ASK to send a draft; Joey reviews and sends that exact message in Letter ----
create table if not exists public.mcp_send_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  client_id       text not null,
  client_name     text,
  account_id      uuid not null references public.mail_accounts(id) on delete cascade,
  draft_id        text not null,
  subject         text,
  recipients      text,
  status          text not null default 'pending' check (status in ('pending','sent','rejected','failed')),
  sent_message_id text,
  created_at      timestamptz not null default now(),
  decided_at      timestamptz
);
create index if not exists mcp_send_requests_user_idx on public.mcp_send_requests (user_id, created_at desc);
alter table public.mcp_send_requests enable row level security;
revoke all on public.mcp_send_requests from public, anon, authenticated;
grant select on public.mcp_send_requests to authenticated;
drop policy if exists mcp_send_requests_self_select on public.mcp_send_requests;
drop policy if exists mcp_send_requests_no_oauth on public.mcp_send_requests;
create policy mcp_send_requests_self_select on public.mcp_send_requests for select to authenticated
  using ((select auth.uid()) = user_id);
create policy mcp_send_requests_no_oauth on public.mcp_send_requests as restrictive for all to authenticated
  using ((select auth.jwt() ->> 'client_id') is null) with check ((select auth.jwt() ->> 'client_id') is null);

-- ---------------------------------------------------------------------------------------------------------------------
-- Scoped tool RPC. Called by the MCP Edge Function AS the OAuth user on EVERY tools/call, before touching mail.
-- Re-checks: authenticated user + OAuth client + live grant + tool level + per-tool allow list + account ownership.
-- Never relies on the tool being hidden from tools/list. Records the call in mcp_audit.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.mcp_mail_tool_begin(p_tool text, p_args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  client text := (select auth.jwt() ->> 'client_id');
  grant_row public.mcp_grants%rowtype;
  read_tools text[] := array['list_accounts','list_folders','search_messages','list_messages','get_message'];
  write_tools text[] := array['mark_read','mark_unread','add_label','remove_label','move_message','archive_message',
                              'untrash_message','create_draft','request_send'];
  delete_tools text[] := array['trash_message'];
  v_account uuid;
  v_audit uuid;
  v_target text;
  accounts jsonb;
begin
  if actor is null or client is null or client = '' then
    raise exception 'OAuth client authorization required' using errcode='42501';
  end if;
  select * into grant_row from public.mcp_grants where user_id=actor and client_id=client and revoked_at is null;
  if not found then raise exception 'Client not authorized' using errcode='42501'; end if;
  if not (p_tool = any(read_tools || write_tools || delete_tools)) then
    raise exception 'Unknown tool' using errcode='22023';
  end if;
  if not exists (select 1 from public.letter_owners o where o.user_id = actor) then
    raise exception 'Letter account not authorized' using errcode='42501';
  end if;
  v_target := left(coalesce(p_args->>'message_id', p_args->>'draft_id', p_args->>'query', p_args->>'folder',
                            p_args->>'subject', p_args->>'account_id', ''), 200);
  if not grant_row.can_read
     or (p_tool = any(write_tools) and not grant_row.can_write)
     or (p_tool = any(delete_tools) and not grant_row.can_delete)
     or (grant_row.allowed_tools is not null and not (p_tool = any(grant_row.allowed_tools))) then
    insert into public.mcp_audit(user_id,client_id,client_name,tool,target_id,result,status,finished_at)
      values(actor,client,grant_row.client_name,p_tool,nullif(v_target,''),'Refused: not allowed by this grant','refused',now());
    -- returned, not raised, so the refusal stays in the audit log (an exception would roll the insert back)
    return jsonb_build_object('refused',true,'error','Insufficient Letter permissions');
  end if;
  if coalesce(p_args->>'account_id','') <> '' then
    begin v_account := (p_args->>'account_id')::uuid;
    exception when others then raise exception 'Unknown account' using errcode='22023'; end;
    if not exists (select 1 from public.mail_accounts a where a.id=v_account and a.user_id=actor and a.status <> 'disconnected') then
      raise exception 'Unknown account' using errcode='22023';
    end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'provider',a.provider,'email',a.email,'status',a.status) order by a.connected_at),'[]'::jsonb)
    into accounts from public.mail_accounts a
   where a.user_id=actor and a.status <> 'disconnected' and (v_account is null or a.id=v_account);
  insert into public.mcp_audit(user_id,client_id,client_name,tool,target_id,status)
    values(actor,client,grant_row.client_name,p_tool,nullif(v_target,''),'started') returning id into v_audit;
  return jsonb_build_object('audit_id',v_audit,'accounts',accounts);
end $$;

-- Finishes the audit row this same client started. For request_send it files the request Joey must approve.
create or replace function public.mcp_mail_tool_finish(p_audit_id uuid, p_ok boolean, p_result text default null,
  p_target text default null, p_send jsonb default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
  client text := (select auth.jwt() ->> 'client_id');
  row_audit public.mcp_audit%rowtype;
  v_account uuid;
begin
  if actor is null or client is null or client = '' then
    raise exception 'OAuth client authorization required' using errcode='42501';
  end if;
  select * into row_audit from public.mcp_audit where id=p_audit_id and user_id=actor and client_id=client and status='started' for update;
  if not found then raise exception 'Unknown call' using errcode='22023'; end if;
  update public.mcp_audit set status = case when p_ok then 'ok' else 'error' end,
         result = left(coalesce(p_result, case when p_ok then 'success' else 'failed' end),300),
         target_id = coalesce(left(nullif(p_target,''),200), target_id), finished_at = now()
   where id = p_audit_id;
  if p_ok and row_audit.tool = 'request_send' and p_send is not null then
    v_account := (p_send->>'account_id')::uuid;
    if not exists (select 1 from public.mail_accounts a where a.id=v_account and a.user_id=actor) then
      raise exception 'Unknown account' using errcode='22023';
    end if;
    insert into public.mcp_send_requests(user_id,client_id,client_name,account_id,draft_id,subject,recipients)
      values(actor,client,row_audit.client_name,v_account,left(p_send->>'draft_id',300),
             left(p_send->>'subject',300),left(p_send->>'recipients',500));
  end if;
end $$;

revoke all on function public.mcp_mail_tool_begin(text, jsonb) from public, anon;
revoke all on function public.mcp_mail_tool_finish(uuid, boolean, text, text, jsonb) from public, anon;
grant execute on function public.mcp_mail_tool_begin(text, jsonb) to authenticated;
grant execute on function public.mcp_mail_tool_finish(uuid, boolean, text, text, jsonb) to authenticated;

notify pgrst, 'reload schema';
