import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
 
  experimental: {
    agentFeedback: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "azqfizmdnpkaevgwhywb.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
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
