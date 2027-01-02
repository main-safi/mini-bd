(() => {
  const cfg = window.MINI_BD_CONFIG || {};
  const FALLBACK_LOGO = cfg.fallbackLogo || "./assets/partner.png";
  const FALLBACK_BANNER = cfg.fallbackBanner || "./assets/banner.png";
  const ALLOWED_CATEGORIES = new Set(["gaming", "vc", "community"]);

  function isSafeDiscordInvite(url) {
    if (typeof url !== "string") return false;
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol !== "https:") return false;
      const host = parsed.hostname.toLowerCase();
      if (host === "discord.gg") {
        return parsed.pathname.replace(/^\/+/, "").length > 0;
      }
      if (host === "discord.com" || host === "www.discord.com") {
        return /^\/invite\/[^/]+/i.test(parsed.pathname);
      }
      return false;
    } catch {
      return false;
    }
  }

  function isSafeAssetPath(url, fallback) {
    if (typeof url !== "string" || !url.trim()) return fallback;
    const trimmed = url.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return fallback;
    return trimmed;
  }

  function normalizePartner(raw, index) {
    if (!raw || typeof raw !== "object") return null;

    const name = String(raw.name || "").trim();
    if (!name) return null;

    const id = String(raw.id || `partner-${index + 1}`)
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "-");

    const handleRaw = String(raw.handle || "").trim();
    const handle = handleRaw ? (handleRaw.startsWith("@") ? handleRaw : `@${handleRaw}`) : "";

    const description = String(raw.description || "").trim();
    const membersNum = Number(raw.members);
    const members = Number.isFinite(membersNum) && membersNum >= 0 ? Math.floor(membersNum) : 0;

    const catRaw = String(raw.category || "community").trim().toLowerCase();
    const category = ALLOWED_CATEGORIES.has(catRaw) ? catRaw : "community";

    const invite = isSafeDiscordInvite(raw.invite) ? raw.invite.trim() : "";

    return {
      id,
      name,
      handle,
      description,
      members,
      category,
      logo: isSafeAssetPath(raw.logo, FALLBACK_LOGO),
      banner: isSafeAssetPath(raw.banner, FALLBACK_BANNER),
      invite
    };
  }

  function parsePartnersTxt(text) {
    if (typeof text !== "string") {
      return { partners: [], errors: 0 };
    }

    const lines = text.split(/\r?\n/);
    const partners = [];
    let errors = 0;

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;

      try {
        const parsed = JSON.parse(trimmed);
        const normalized = normalizePartner(parsed, idx);
        if (!normalized) {
          errors += 1;
          return;
        }
        partners.push(normalized);
      } catch {
        errors += 1;
      }
    });

    return { partners, errors };
  }

  window.MINI_BD_PARSER = Object.freeze({
    parsePartnersTxt,
    normalizePartner,
    isSafeDiscordInvite
  });
})();
