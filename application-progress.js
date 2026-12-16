document.addEventListener("DOMContentLoaded", async () => {
  const loadingView = document.querySelector("#loadingView");
  const verificationView = document.querySelector("#verificationView");
  const progressTrack = document.querySelector(".loading-track");
  const loadingBar = document.querySelector("#loadingBar");
  const steps = document.querySelector("#verificationSteps");
  const checks = [...steps.querySelectorAll("li")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const delay = reducedMotion ? 100 : 700;

  loadingBar.classList.add("is-running");
  progressTrack.setAttribute("aria-valuenow", "0");
  await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? delay : 1900));
  progressTrack.setAttribute("aria-valuenow", "100");
  loadingView.hidden = true;
  verificationView.hidden = false;

  for (const step of checks) {
    await new Promise((resolve) => window.setTimeout(resolve, delay));
    step.classList.add("complete");
    step.querySelector(".step-check").textContent = "✓";
  }

  await new Promise((resolve) => window.setTimeout(resolve, delay));
  const contactsUrl = new URL("/application-contacts.html", window.location.origin);
  const agentId = new URLSearchParams(window.location.search).get("agent");
  if (agentId) contactsUrl.searchParams.set("agent", agentId);
  window.location.replace(contactsUrl.href);
});
