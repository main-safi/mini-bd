document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  const copyBtn = document.getElementById("copyInviteBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const invite = copyBtn.dataset.invite || "https://discord.gg/Rd5nW3EXcH";
      try {
        await navigator.clipboard.writeText(invite);
        window.showToast?.("Invite copied: discord.gg/Rd5nW3EXcH");
      } catch {
        window.showToast?.(invite);
      }
    });
  }

  const boxes = Array.from(document.querySelectorAll(".rule-cb"));
  const counter = document.getElementById("gateCounter");
  const status = document.getElementById("gateStatus");
  if (boxes.length && counter && status) {
    const syncGate = () => {
      const checked = boxes.filter((b) => b.checked).length;
      counter.textContent = `${checked} / ${boxes.length} Rules Checked`;
      status.textContent = checked === boxes.length ? "Ready to join!" : "Check all 7 to unlock ready state";
    };
    boxes.forEach((b) => b.addEventListener("change", syncGate));
  }
});
