import "./globals.css";
import "./themes.css";
import "simplebar-react/dist/simplebar.min.css";
import { Suspense } from "react";
import LayoutContent from "./components/LayoutContent";
import { Toaster } from "sonner";
import {
  Syne,
  Figtree,
  Cormorant_Garamond,
  DM_Sans,
  Libre_Baskerville,
  Outfit,
} from "next/font/google";
import { DEFAULT_THEME, THEME_STORAGE_KEY, themeIds } from "../lib/themes";
import {
  DEFAULT_DESCRIPTION,
  SITE_ADDRESS,
  SITE_EMAIL,
  SITE_LEGAL_NAME,
  SITE_NAME,
  SITE_PHONE_E164,
  getSiteUrl,
} from "../lib/site";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const libre = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const themeInitScript = `
(function () {
  try {
    var key = ${JSON.stringify(THEME_STORAGE_KEY)};
    var fallback = ${JSON.stringify(DEFAULT_THEME)};
    var saved = localStorage.getItem(key);
    var allowed = ${JSON.stringify(themeIds)};
    var theme = allowed.indexOf(saved) !== -1 ? saved : fallback;
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", ${JSON.stringify(DEFAULT_THEME)});
  }
})();
`;

const fontVars = [
  figtree.variable,
  syne.variable,
  cormorant.variable,
  dmSans.variable,
  libre.variable,
  outfit.variable,
].join(" ");

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Uniform Textile | Military Ribbons and Medals",
    template: "%s | Uniform Textile",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "military ribbons",
    "campaign medals",
    "uniform badges",
    "custom ribbon weave",
    "Gujranwala textile",
    "Uniform Textile",
  ],
  authors: [{ name: SITE_LEGAL_NAME }],
  creator: SITE_LEGAL_NAME,
  publisher: SITE_LEGAL_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: "Uniform Textile | Military Ribbons and Medals",
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/hero-section.jpg",
        width: 1200,
        height: 630,
        alt: "Uniform Textile military ribbons and medals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uniform Textile | Military Ribbons and Medals",
    description: DEFAULT_DESCRIPTION,
    images: ["/hero-section.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_LEGAL_NAME,
  alternateName: SITE_NAME,
  url: siteUrl,
  email: SITE_EMAIL,
  telephone: SITE_PHONE_E164,
  address: {
    "@type": "PostalAddress",
    ...SITE_ADDRESS,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={fontVars}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body className={figtree.className}>
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
          <LayoutContent>
            {children}
            <Toaster position="top-right" richColors />
          </LayoutContent>
        </Suspense>
      </body>
    </html>
  );
}
