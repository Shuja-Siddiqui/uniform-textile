import type { NextConfig } from "next";

const FALLBACK_SUPABASE_IMAGE_HOST = "azqfizmdnpkaevgwhywb.supabase.co";

function supabaseImageHosts() {
  const hosts = new Set([FALLBACK_SUPABASE_IMAGE_HOST]);
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

  if (raw) {
    try {
      hosts.add(new URL(raw).hostname);
    } catch {
      // Keep the fallback host if the env URL is invalid.
    }
  }

  return [...hosts];
}

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  images: {
    remotePatterns: supabaseImageHosts().map((hostname) => ({
      protocol: "https" as const,
      hostname,
      pathname: "/storage/v1/object/public/**",
    })),
  },
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/dashbord",
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
