document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const meter = document.getElementById("scrollMeter");
  if (meter) {
    const syncMeter = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      meter.style.width = `${max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0}%`;
    };
    window.addEventListener("scroll", syncMeter, { passive: true });
    syncMeter();
  }

  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("siteNav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    nav.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        btn.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      })
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        btn.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
        btn.focus();
      }
    });
  }
});

window.showToast = function showToast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("open");
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => el.classList.remove("open"), 2400);
};
