alter table public.partners
  add column if not exists partner_whatsapp_url text,
  add column if not exists developer_name text,
  add column if not exists developer_whatsapp_url text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'partners_partner_whatsapp_url_check'
      and conrelid = 'public.partners'::regclass
  ) then
    alter table public.partners
      add constraint partners_partner_whatsapp_url_check
      check (
        partner_whatsapp_url is null
        or partner_whatsapp_url ~ '^https://(wa\.me|api\.whatsapp\.com)(/|\?|$)'
      );
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'partners_developer_whatsapp_url_check'
      and conrelid = 'public.partners'::regclass
  ) then
    alter table public.partners
      add constraint partners_developer_whatsapp_url_check
      check (
        developer_whatsapp_url is null
        or developer_whatsapp_url ~ '^https://(wa\.me|api\.whatsapp\.com)(/|\?|$)'
      );
  end if;
end;
$$;

create or replace function public.get_agent_contacts(p_agent_id uuid)
returns table (
  partner_name text,
  partner_whatsapp_url text,
  developer_name text,
  developer_whatsapp_url text
)
language sql
security definer
set search_path = ''
as $$
  select
    p.name,
    p.partner_whatsapp_url,
    p.developer_name,
    p.developer_whatsapp_url
  from public.partners as p
  where p.id = p_agent_id
    and p.status = 'active'
    and nullif(btrim(p.partner_whatsapp_url), '') is not null
    and nullif(btrim(p.developer_name), '') is not null
    and nullif(btrim(p.developer_whatsapp_url), '') is not null
  limit 1;
$$;

revoke all on function public.get_agent_contacts(uuid) from public;
grant execute on function public.get_agent_contacts(uuid) to anon, authenticated;
