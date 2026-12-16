document.addEventListener("DOMContentLoaded", async () => {
  const config = window.APP_CONFIG || {};
  const status = document.querySelector("#contactStatus");
  const options = document.querySelector("#contactOptions");
  const agentId = new URLSearchParams(window.location.search).get("agent");

  if (!agentId) {
    status.textContent = "This page needs an agent-specific link. Please reopen the program link you were given.";
    return;
  }

  if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase) {
    status.textContent = "Agent contacts are unavailable right now. Please try again later.";
    return;
  }

  function getWhatsAppUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol === "https:" && ["wa.me", "api.whatsapp.com", "wa.link"].includes(url.hostname)) {
        return url.href;
      }
    } catch {
      return null;
    }
    return null;
  }

  const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);

  try {
    const { data, error } = await client
      .rpc("get_agent_contacts", { p_agent_id: agentId })
      .maybeSingle();

    if (error) {
      console.error(error);
      status.textContent = "Agent contacts are unavailable right now. Please try again later.";
      return;
    }

    if (!data) {
      status.textContent = "This agent link is invalid, inactive, or no longer configured.";
      return;
    }

    const partnerUrl = getWhatsAppUrl(data.partner_whatsapp_url);
    const developerUrl = getWhatsAppUrl(data.developer_whatsapp_url);
    if (!partnerUrl || !developerUrl) {
      status.textContent = "Agent contacts are not configured correctly. Please contact the site administrator.";
      return;
    }

    const partnerName = data.partner_name.trim();
    const developerName = data.developer_name.trim();
    document.querySelector("#partnerName").textContent = partnerName;
    document.querySelector("#developerName").textContent = developerName;

    const partnerLink = document.querySelector("#partnerWhatsApp");
    partnerLink.href = partnerUrl;
    partnerLink.textContent = `Chat with Shopify Partner ${partnerName} on WhatsApp`;
    partnerLink.setAttribute("aria-label", `Chat with Shopify Partner ${partnerName} on WhatsApp`);

    const developerLink = document.querySelector("#developerWhatsApp");
    developerLink.href = developerUrl;
    developerLink.textContent = `Chat with Shopify Developer ${developerName} on WhatsApp`;
    developerLink.setAttribute("aria-label", `Chat with Shopify Developer ${developerName} on WhatsApp`);
    status.hidden = true;
    options.hidden = false;
  } catch (error) {
    console.error(error);
    status.textContent = "Agent contacts are unavailable right now. Please try again later.";
  }
});
