import path from "node:path";
import type { NextConfig } from "next";

const assetOrigin = process.env["ASSET_ORIGIN"];

const api = (process.env["API_INTERNAL_URL"] ?? "http://localhost:4000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.join(process.cwd(), "../../"),
  poweredByHeader: false,
  // /api/v1 is proxied to the NestJS API so the refresh cookie stays first-party.
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${api}/api/v1/:path*` },
      ...(assetOrigin
        ? [{ source: "/__l5e/:path*", destination: `${assetOrigin}/__l5e/:path*` }]
        : []),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
