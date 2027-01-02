(() => {
  const isSubpage = /\/(terms|request)\/($|index\.html)/.test(window.location.pathname);
  const assetPrefix = isSubpage ? "../" : "./";

  window.MINI_BD_CONFIG = Object.freeze({
    brandName: "MINI BANGLADESH",
    inviteUrl: "https://discord.gg/Rd5nW3EXcH",
    canonicalBase: "https://main-safi.github.io/mini-bd/",
    formspreeEndpoint: "https://formspree.io/f/xzegojjl",
    partnersTxtUrl: `${assetPrefix}data/partners.txt`,
    fallbackLogo: `${assetPrefix}assets/partner.png`,
    fallbackBanner: `${assetPrefix}assets/banner.png`,
    startYear: 2026
  });
})();
