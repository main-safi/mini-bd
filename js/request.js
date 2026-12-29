const ENDPOINT = "https://formspree.io/f/xzegojjl";
const FALLBACK_EMAIL = "mini-bangladesh@proton.me";

async function getClientIp() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch("https://api.ipify.org?format=json", { signal: controller.signal });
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
  const copyReceiptBtn = document.getElementById("copyReceiptBtn");
  const copyStatus = document.getElementById("copyStatus");

  if (!form) return;

  let latestReceipt = "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const userInput = document.getElementById("discordUser");
    const idInput = document.getElementById("discordId");
    const statusInput = document.getElementById("status");
    const notesInput = document.getElementById("notes");
    const confirmInput = document.getElementById("confirm");

    const user = userInput.value.trim();
    const id = idInput.value.trim();
    const status = statusInput.value;
    const notes = notesInput.value.trim() || "None";

    if (!user || !/^\d{17,19}$/.test(id) || !confirmInput.checked) {
      formError.textContent = "Please enter a valid Discord username, a 17–19 digit User ID, and check the acknowledgment box.";
      formError.classList.remove("hidden");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    const ipAddress = await getClientIp();
    const timestamp = new Date().toISOString();

    latestReceipt =
      `MINI BANGLADESH — Data Deletion Request\n` +
      `Submitted (UTC): ${timestamp}\n` +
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
          submittedAtUtc: timestamp,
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
      thankYouPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(latestReceipt).catch(() => {});
      }

      const subject = encodeURIComponent(`Data Deletion Request - ${user} (${id})`);
      const body = encodeURIComponent(latestReceipt);

      formError.innerHTML =
        `Automated submission failed (${err.message || "network error"}). ` +
        `Your request summary was copied—<a href="mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}">open email client</a> ` +
        `or send it manually to <strong>${FALLBACK_EMAIL}</strong>.`;
      formError.classList.remove("hidden");
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Deletion Request";
    }
  });

  if (copyReceiptBtn) {
    copyReceiptBtn.addEventListener("click", async () => {
      if (!latestReceipt || !navigator.clipboard?.writeText) return;
      try {
        await navigator.clipboard.writeText(latestReceipt);
        copyStatus.textContent = "Receipt copied to clipboard.";
        copyStatus.classList.remove("hidden");
      } catch {
        copyStatus.textContent = "Could not copy automatically.";
        copyStatus.classList.remove("hidden");
      }
    });
  }
});
