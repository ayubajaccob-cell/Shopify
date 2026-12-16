alter table public.partners
  drop constraint if exists partners_partner_whatsapp_url_check,
  drop constraint if exists partners_developer_whatsapp_url_check;

alter table public.partners
  add constraint partners_partner_whatsapp_url_check
  check (
    partner_whatsapp_url is null
    or partner_whatsapp_url ~ '^https://(wa\.me|api\.whatsapp\.com|wa\.link)(/|\?|$)'
  ),
  add constraint partners_developer_whatsapp_url_check
  check (
    developer_whatsapp_url is null
    or developer_whatsapp_url ~ '^https://(wa\.me|api\.whatsapp\.com|wa\.link)(/|\?|$)'
  );
