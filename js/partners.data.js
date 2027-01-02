(() => {
  const cfg = window.MINI_BD_CONFIG || {};
  const fallbackLogo = cfg.fallbackLogo || "./assets/partner.png";
  const fallbackBanner = cfg.fallbackBanner || "./assets/banner.png";
  const inviteUrl = cfg.inviteUrl || "https://discord.gg/Rd5nW3EXcH";

  window.MINI_BD_FALLBACK_PARTNERS = Object.freeze([
    {
      id: "mini-bd-main",
      name: "MINI BANGLADESH",
      handle: "@minibd",
      description: "Main Bangladeshi Discord hub for gaming lobbies, voice rooms, and events.",
      members: 1000,
      category: "community",
      logo: fallbackLogo,
      banner: fallbackBanner,
      invite: inviteUrl
    }
  ]);
})();
