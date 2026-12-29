document.addEventListener("DOMContentLoaded", () => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  const copyBtn = document.getElementById("copyInviteBtn");
  copyBtn?.addEventListener("click", async () => {
    const invite = copyBtn.dataset.invite || "https://discord.gg/Rd5nW3EXcH";
    try {
      await navigator.clipboard.writeText(invite);
      window.showToast?.("Copied discord.gg/Rd5nW3EXcH");
    } catch {
      window.showToast?.(invite);
    }
  });

  const boxes = Array.from(document.querySelectorAll(".gate-cb"));
  const counter = document.getElementById("gateCounter");
  const status = document.getElementById("gateStatus");
  if (boxes.length && counter && status) {
    const update = () => {
      const count = boxes.filter((b) => b.checked).length;
      counter.textContent = `${count} / ${boxes.length} Checked`;
      status.textContent = count === boxes.length ? "Ready to join." : "Check all 7 before joining";
    };
    boxes.forEach((b) => b.addEventListener("change", update));
  }

  const tabs = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".mod-card"));
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter || "all";
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
});
