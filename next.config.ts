import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Made up, for testing Kavora: a config file that shouldn't be public. It holds no secret.
  async rewrites() {
    return [{ source: "/.npmrc", destination: "/made-up-config.txt" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default config;
