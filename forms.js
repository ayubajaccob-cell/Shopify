document.addEventListener("DOMContentLoaded", () => {
  const config = window.APP_CONFIG || {};
  const form = document.querySelector("#applicationForm, #partnerApplicationForm");
  if (!form) return;

  const status = form.querySelector(".form-note");
  const button = form.querySelector("button[type='submit']");
  const configured = Boolean(config.formspreeEndpoint);
  const isProgramApplication = form.id === "applicationForm";
  const buttonLabel = button?.textContent || "Submit application";
  const agentId = isProgramApplication ? new URLSearchParams(window.location.search).get("agent") : null;
  const agentIdField = form.querySelector("[name='agent_id']");
  if (agentIdField) agentIdField.value = agentId || "";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!configured) {
      if (status) status.textContent = "Application submission is unavailable right now. Please try again later.";
      return;
    }

    if (button) {
      button.disabled = true;
      button.textContent = "Submitting...";
    }
    if (status) status.textContent = "Submitting your application...";

    try {
      const formData = new FormData(form);
      formData.set("application_type", isProgramApplication ? "shopify_dev_program" : "partner_application");
      if (agentId) formData.set("agent_id", agentId);

      const response = await fetch(config.formspreeEndpoint, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      });

      if (!response.ok) {
        throw new Error(`Application submission failed (${response.status}).`);
      }

      if (isProgramApplication) {
        const progressUrl = new URL("/application-progress.html", window.location.origin);
        if (agentId) progressUrl.searchParams.set("agent", agentId);
        window.location.assign(progressUrl.href);
        return;
      }

      form.reset();
      if (status) status.textContent = "Your details have been submitted to help us review your partner application.";
    } catch (error) {
      if (status) status.textContent = "Submission failed. Please try again or contact support.";
      console.error(error);
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = buttonLabel;
      }
    }
  });
});
