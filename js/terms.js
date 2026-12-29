document.addEventListener("DOMContentLoaded", () => {
  const links = Array.from(document.querySelectorAll(".toc-card a[href^='#']"));
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (!links.length || !sections.length) return;

  const mark = (id) =>
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) mark(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((sec) => io.observe(sec));
  }
});
