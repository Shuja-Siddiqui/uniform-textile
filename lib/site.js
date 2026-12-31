export const SITE_NAME = "Uniform Textile";
export const SITE_LEGAL_NAME = "Uniform Textile Industry";
export const SITE_EMAIL = "info@uniformtextileindustry.com";
export const SITE_PHONE = "+92 304 884 6972";
export const SITE_PHONE_E164 = "+923048846972";

export const SITE_ADDRESS = {
  streetAddress: "Industry Sector 5, Model Town",
  addressLocality: "Gujranwala",
  postalCode: "52250",
  addressRegion: "Punjab",
  addressCountry: "PK",
};

function withHttps(value) {
  const trimmed = String(value || "")
    .trim()
    .replace(/\/$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getSiteUrl() {
  const fromEnv = withHttps(process.env.NEXT_PUBLIC_SITE_URL);
  if (fromEnv) return fromEnv;

  const productionHost = withHttps(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (productionHost) return productionHost;

  const vercelHost = withHttps(process.env.VERCEL_URL);
  if (vercelHost) return vercelHost;

  return "https://uniformtextileindustry.com";
}

export const DEFAULT_DESCRIPTION =
  "Military ribbons, medals, and badges woven in Gujranwala. Shop the catalog, design a custom ribbon, or order bespoke manufacturing for commands worldwide.";

export const noIndexRobots = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};
