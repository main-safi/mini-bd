const ENDPOINT = "https://formspree.io/f/xzegojjl";
const FALLBACK_EMAIL = "mini-bangladesh@proton.me";

async function getClientIp() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal
    });
    if (!res.ok) return "Unavailable";
    const data = await res.json();
    return data.ip || "Unavailable";
  } catch {
    return "Unavailable";
  } finally {
    clearTimeout(timeout);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("deletionForm");
  const formPanel = document.getElementById("formPanel");
  const thankYouPanel = document.getElementById("thankYouPanel");
  const submitBtn = document.getElementById("submitBtn");
  const formError = document.getElementById("formError");
  const submittedUser = document.getElementById("submittedUser");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    const user = document.getElementById("discordUser").value.trim();
    const id = document.getElementById("discordId").value.trim();
    const status = document.getElementById("status").value;
    const notes = document.getElementById("notes").value.trim() || "None";
    const ipAddress = await getClientIp();

    const plainSummary =
      `MINI BANGLADESH — Data Deletion Request\n` +
      `Username: ${user}\n` +
      `User ID: ${id}\n` +
      `Status: ${status}\n` +
      `IP Address: ${ipAddress}\n` +
      `Details: ${notes}`;

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          subject: `Data Deletion Request - ${user} (${id})`,
          discordUsername: user,
          discordUserId: id,
          membershipStatus: status,
          ipAddress: ipAddress,
          additionalDetails: notes
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      submittedUser.textContent = `${user} (${id})`;
      formPanel.classList.add("hidden");
      thankYouPanel.classList.remove("hidden");
    } catch (err) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(plainSummary).catch(() => {});
      }

      const subject = encodeURIComponent(`Data Deletion Request - ${user} (${id})`);
      const body = encodeURIComponent(plainSummary);

      formError.innerHTML =
        `Automated endpoint unavailable (${err.message || "network error"}). ` +
        `Your request text was copied—<a href="mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}">open email client</a> ` +
        `or send it manually to <strong>${FALLBACK_EMAIL}</strong>.`;
      formError.classList.remove("hidden");
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Deletion Request";
    }
  });
});
