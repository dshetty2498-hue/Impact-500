import type { NextConfig } from "next";

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'self' blob:",
  "img-src 'self' data: blob: https://www.google.com https://*.gstatic.com",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self' https: wss:",
  "object-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  experimental: { cpus: 3, optimizePackageImports: ["lucide-react", "recharts"] },
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/public-index", destination: "/leaderboard", permanent: true },
      { source: "/building-impact-horizon", destination: "/building-impact500", permanent: true },
      {
        source: "/research/impact-horizon-2026",
        destination: "/annual-reports/2026",
        permanent: true,
      },
      ...["2025-digital-edition", "2026-digital-edition", "annual-report-2026"].map((name) => ({
        source: "/reports/impact-horizon-" + name + ".pdf",
        destination: "/reports/impact500-" + name + ".pdf",
        permanent: true,
      })),
      { source: "/annual-report", destination: "/annual-reports/2026", permanent: true },
      {
        source: "/research/annual-outlook-2025",
        destination: "/annual-reports/2025",
        permanent: true,
      },
      {
        source: "/research/impact500-2026",
        destination: "/annual-reports/2026",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Origin-Agent-Cluster", value: "?1" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
      {
        source: "/reports/:path*.pdf",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
