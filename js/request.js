const ENDPOINT = "https://formsubmit.co/ajax/mini-bangladesh@proton.me";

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

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          _subject: `Data Deletion Request - ${user} (${id})`,
          _captcha: "false",
          "Discord Username": user,
          "Discord User ID": id,
          "Membership Status": status,
          "Additional Details": notes
        })
      });

      if (!response.ok) {
        throw new Error("Submission failed. Please try again.");
      }

      submittedUser.textContent = `${user} (${id})`;
      formPanel.classList.add("hidden");
      thankYouPanel.classList.remove("hidden");
    } catch (err) {
      formError.textContent = "Could not send your request right now. Please try again in a moment.";
      formError.classList.remove("hidden");
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Deletion Request";
    }
  });
});
