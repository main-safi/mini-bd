const ENDPOINT = "https://formspree.io/f/xzegojjl";
const FALLBACK_EMAIL = "mini-bangladesh@proton.me";

function makeRequestId() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MBD-${ymd}-${rand}`;
}

async function getClientIp() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch("https://api.ipify.org?format=json", { signal: controller.signal });
    if (!res.ok) return "Unavailable";
    const data = await res.json();
    return data.ip || "Unavailable";
  } catch {
    return "Unavailable";
  } finally {
    clearTimeout(timer);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("deletionForm");
  if (!form) return;

  const formPanel = document.getElementById("formPanel");
  const thankYouPanel = document.getElementById("thankYouPanel");
  const submitBtn = document.getElementById("submitBtn");
  const formError = document.getElementById("formError");
  const submittedUser = document.getElementById("submittedUser");
  const copyReceiptBtn = document.getElementById("copyReceiptBtn");
  const copyStatus = document.getElementById("copyStatus");
  let latestReceipt = "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const user = document.getElementById("discordUser").value.trim();
    const id = document.getElementById("discordId").value.trim();
    const status = document.getElementById("status").value;
    const notes = document.getElementById("notes").value.trim() || "None";
    const confirmed = document.getElementById("confirm").checked;

    if (!user || !/^\d{17,19}$/.test(id) || !confirmed) {
      formError.textContent = "Enter a valid Discord username, a 17–19 digit User ID, and check the acknowledgment box.";
      formError.classList.remove("hidden");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    const requestId = makeRequestId();
    const timestamp = new Date().toISOString();
    const ipAddress = await getClientIp();

    latestReceipt =
      `MINI BANGLADESH — Data Deletion Request\n` +
      `Request ID: ${requestId}\n` +
      `Submitted (UTC): ${timestamp}\n` +
      `Username: ${user}\n` +
      `User ID: ${id}\n` +
      `Status: ${status}\n` +
      `IP Address: ${ipAddress}\n` +
      `Details: ${notes}`;

    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          subject: `[${requestId}] Data Deletion Request - ${user} (${id})`,
          requestId,
          discordUsername: user,
          discordUserId: id,
          membershipStatus: status,
          ipAddress,
          submittedAtUtc: timestamp,
          additionalDetails: notes
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      submittedUser.textContent = `${user} (${id}) · ${requestId}`;
      formPanel.classList.add("hidden");
      thankYouPanel.classList.remove("hidden");
      window.showToast?.(`Logged ${requestId}`);
    } catch (err) {
      navigator.clipboard?.writeText?.(latestReceipt).catch(() => {});
      const subject = encodeURIComponent(`[${requestId}] Data Deletion Request - ${user} (${id})`);
      const body = encodeURIComponent(latestReceipt);
      formError.innerHTML =
        `Automated endpoint unavailable (${err.message || "network error"}). Receipt copied — ` +
        `<a href="mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}">open email client</a> or send manually to <strong>${FALLBACK_EMAIL}</strong>.`;
      formError.classList.remove("hidden");
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Deletion Request";
    }
  });

  copyReceiptBtn?.addEventListener("click", async () => {
    if (!latestReceipt) return;
    try {
      await navigator.clipboard.writeText(latestReceipt);
      copyStatus.textContent = "Receipt copied to clipboard.";
      copyStatus.classList.remove("hidden");
      window.showToast?.("Receipt copied");
    } catch {
      copyStatus.textContent = "Could not copy automatically.";
      copyStatus.classList.remove("hidden");
    }
  });
});
