const ADMIN_EMAIL = "YOUR_CONTACT_EMAIL@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("deletionForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const user = document.getElementById("discordUser").value.trim();
    const id = document.getElementById("discordId").value.trim();
    const status = document.getElementById("status").value;
    const notes = document.getElementById("notes").value.trim() || "None";

    const subject = encodeURIComponent(`Data Deletion Request - ${user} (${id})`);
    const body = encodeURIComponent(
      `MINI BANGLADESH — Formal Data Deletion Request\n\n` +
      `Discord Username: ${user}\n` +
      `Discord User ID: ${id}\n` +
      `Membership Status: ${status}\n` +
      `Additional Details: ${notes}\n\n` +
      `I request the erasure of personal identifiers and eligible server-level telemetry associated with this account.`
    );

    window.location.href = `mailto:${ADMIN_EMAIL}?subject=${subject}&body=${body}`;
  });
});
