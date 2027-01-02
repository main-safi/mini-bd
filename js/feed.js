(() => {
  const cfg = window.MINI_BD_CONFIG || {};
  const parser = window.MINI_BD_PARSER || {};
  const fallbackLogo = cfg.fallbackLogo || "./assets/partner.png";
  const fallbackBanner = cfg.fallbackBanner || "./assets/banner.png";

  const grid = document.getElementById("partnersGrid");
  const searchInput = document.getElementById("partnerSearch");
  const pills = Array.from(document.querySelectorAll(".pill[data-filter]"));

  if (!grid) return;

  let allPartners = [];
  let activeCategory = "all";
  let searchQuery = "";

  function formatMembers(count) {
    return `${new Intl.NumberFormat().format(count)} members`;
  }

  function createStatusBanner(message, variant, actionLabel, onAction) {
    const banner = document.createElement("div");
    banner.className = `status-banner${variant ? ` is-${variant}` : ""}`;

    const text = document.createElement("span");
    text.textContent = message;
    banner.appendChild(text);

    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.textContent = actionLabel;
      btn.addEventListener("click", onAction);
      banner.appendChild(btn);
    }

    return banner;
  }

  function createPartnerCard(partner) {
    const card = document.createElement("article");
    card.className = "partner-card";
    card.dataset.partnerId = partner.id;

    const media = document.createElement("div");
    media.className = "partner-media";

    const banner = document.createElement("img");
    banner.className = "partner-banner";
    banner.src = partner.banner || fallbackBanner;
    banner.alt = `${partner.name} banner`;
    banner.loading = "lazy";
    banner.decoding = "async";
    banner.addEventListener("error", () => {
      if (banner.src !== fallbackBanner) banner.src = fallbackBanner;
    }, { once: true });

    const logo = document.createElement("img");
    logo.className = "partner-logo";
    logo.src = partner.logo || fallbackLogo;
    logo.alt = `${partner.name} icon`;
    logo.loading = "lazy";
    logo.decoding = "async";
    logo.addEventListener("error", () => {
      if (logo.src !== fallbackLogo) logo.src = fallbackLogo;
    }, { once: true });

    media.append(banner, logo);

    const body = document.createElement("div");
    body.className = "partner-body";

    const titleRow = document.createElement("div");
    titleRow.className = "partner-title-row";

    const name = document.createElement("h3");
    name.className = "partner-name";
    name.textContent = partner.name;
    titleRow.appendChild(name);

    if (partner.handle) {
      const handle = document.createElement("span");
      handle.className = "partner-handle";
      handle.textContent = partner.handle;
      titleRow.appendChild(handle);
    }

    const desc = document.createElement("p");
    desc.className = "partner-desc";
    desc.textContent = partner.description || "Community partner server.";

    body.append(titleRow, desc);

    const meta = document.createElement("div");
    meta.className = "partner-meta";
    meta.textContent = `${formatMembers(partner.members)} · ${partner.category}`;

    const action = document.createElement("a");
    action.className = "partner-action";
    if (partner.invite) {
      action.href = partner.invite;
      action.target = "_blank";
      action.rel = "noopener noreferrer";
      action.textContent = "Join";
    } else {
      action.href = "#partners";
      action.setAttribute("aria-disabled", "true");
      action.textContent = "Unavailable";
    }

    card.append(media, body, meta, action);
    return card;
  }

  function renderFiltered() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allPartners.filter((p) => {
      const matchesCat = activeCategory === "all" || p.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = `${p.name} ${p.handle} ${p.description} ${p.category}`.toLowerCase();
      return haystack.includes(q);
    });

    grid.replaceChildren();

    if (filtered.length === 0) {
      grid.appendChild(
        createStatusBanner(
          "No partner servers match your filter.",
          "",
          "Reset filters",
          () => {
            activeCategory = "all";
            searchQuery = "";
            if (searchInput) searchInput.value = "";
            pills.forEach((pill) => {
              pill.setAttribute("aria-pressed", String(pill.dataset.filter === "all"));
            });
            renderFiltered();
          }
        )
      );
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((partner) => fragment.appendChild(createPartnerCard(partner)));
    grid.appendChild(fragment);
  }

  async function loadPartners() {
    const txtUrl = cfg.partnersTxtUrl || "./data/partners.txt";
    const fallbackList = Array.isArray(window.MINI_BD_FALLBACK_PARTNERS)
      ? window.MINI_BD_FALLBACK_PARTNERS
      : [];

    try {
      const res = await fetch(txtUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rawText = await res.text();
      const parsed = typeof parser.parsePartnersTxt === "function"
        ? parser.parsePartnersTxt(rawText)
        : { partners: [], errors: 0 };

      if (parsed.partners.length > 0) {
        allPartners = parsed.partners;
        renderFiltered();
        return;
      }
      throw new Error("No valid partner entries in partners.txt");
    } catch {
      allPartners = fallbackList
        .map((item, i) =>
          typeof parser.normalizePartner === "function" ? parser.normalizePartner(item, i) : item
        )
        .filter(Boolean);

      renderFiltered();
      if (allPartners.length > 0) {
        grid.prepend(
          createStatusBanner(
            "Showing offline fallback partner list (partners.txt unavailable).",
            "is-err"
          )
        );
      } else {
        grid.replaceChildren(
          createStatusBanner("Unable to load partner servers right now.", "is-err")
        );
      }
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      renderFiltered();
    });
  }

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCategory = pill.dataset.filter || "all";
      pills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));
      renderFiltered();
    });
  });

  loadPartners();
})();
