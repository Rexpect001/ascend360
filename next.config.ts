import type { NextConfig } from "next";

/**
 * Domain migration (see docs/DOMAIN-MIGRATION.md).
 * When the new domain is live, set on Vercel:
 *   PRIMARY_HOST=theajfoundation.org          (the new canonical host)
 *   LEGACY_HOSTS=ascend360.org,www.ascend360.org
 * Every request to a legacy host is then 301-redirected to the same path on
 * PRIMARY_HOST, preserving links and search rankings. Unset = no redirect.
 */
const PRIMARY_HOST = process.env.PRIMARY_HOST;
const LEGACY_HOSTS = (process.env.LEGACY_HOSTS || "").split(",").map((h) => h.trim()).filter(Boolean);

// Allow next/image to load uploads from a custom public bucket domain.
const PUBLIC_UPLOAD_HOST = (() => {
  try {
    return process.env.S3_PUBLIC_URL ? new URL(process.env.S3_PUBLIC_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // Branded 404 for unmatched URLs across both root layouts (app/global-not-found.tsx).
  experimental: { globalNotFound: true },

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "**.r2.dev" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
      ...(PUBLIC_UPLOAD_HOST ? [{ protocol: "https" as const, hostname: PUBLIC_UPLOAD_HOST }] : []),
    ],
  },

  async redirects() {
    const domain =
      PRIMARY_HOST && LEGACY_HOSTS.length
        ? LEGACY_HOSTS.map((host) => ({
            source: "/:path*",
            has: [{ type: "host" as const, value: host }],
            destination: `https://${PRIMARY_HOST}/:path*`,
            permanent: true,
          }))
        : [];

    return [
      ...domain,
      // Old URL structure → new (fixes 404s from old links and search results)
      { source: "/projects", destination: "/programs", permanent: true },
      { source: "/projects/:slug", destination: "/programs/:slug", permanent: true },
      { source: "/blog", destination: "/news", permanent: true },
      { source: "/blog/:slug", destination: "/news/:slug", permanent: true },
      { source: "/support", destination: "/donate", permanent: true },
      { source: "/support-us", destination: "/donate", permanent: true },
      { source: "/partners", destination: "/partner", permanent: true },
      { source: "/partner-with-us", destination: "/partner", permanent: true },
      { source: "/governance", destination: "/transparency", permanent: true },
      { source: "/stories", destination: "/news", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/terms", destination: "/terms-of-service", permanent: true },
      { source: "/xcel360", destination: "/programs/xcel360", permanent: true },
      { source: "/get-involved/partner", destination: "/partner", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
