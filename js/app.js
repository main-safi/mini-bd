(() => {
  const cfg = window.MINI_BD_CONFIG || {};

  function initYear() {
    const el = document.getElementById("year");
    if (!el) return;
    const start = Number(cfg.startYear) || 2026;
    const current = Math.max(start, new Date().getFullYear());
    el.textContent = current > start ? `${start}-${current}` : String(current);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function initMobileNav() {
    const btn = document.getElementById("menuBtn");
    const nav = document.getElementById("siteNav");
    if (!btn || !nav) return;

    function setOpen(open) {
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }

    btn.addEventListener("click", () => {
      const nextState = btn.getAttribute("aria-expanded") !== "true";
      setOpen(nextState);
    });

    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });

    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("is-open")) return;
      if (e.target.closest("#siteNav") || e.target.closest("#menuBtn")) return;
      setOpen(false);
    });
  }

  function initCopyInvite() {
    const btn = document.getElementById("copyInviteBtn");
    if (!btn) return;

    btn.addEventListener("click", async () => {
      const invite = btn.dataset.invite || cfg.inviteUrl || "https://discord.gg/Rd5nW3EXcH";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(invite);
        } else {
          const input = document.createElement("textarea");
          input.value = invite;
          input.setAttribute("readonly", "");
          input.style.position = "fixed";
          input.style.opacity = "0";
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        }
        showToast("Invite link copied.");
      } catch {
        showToast("Copy failed — use Join Server.");
      }
    });
  }

  window.MINI_BD_UI = Object.freeze({ showToast });

  initYear();
  initMobileNav();
  initCopyInvite();
})();
