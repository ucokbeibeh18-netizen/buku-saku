import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const isGitHubPagesBuild = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPagesBuild ? "/buku-saku" : "";

const withPWA = withPWAInit({
  dest: "public",
  register: true,
  disable: process.env.NODE_ENV === "development",
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    runtimeCaching: [
      {
        urlPattern: ({ request, url }) =>
          request.method === "GET" &&
          (request.mode === "navigate" || url.searchParams.has("_rsc")) &&
          [
            "/dashboard",
            "/panduan-npd",
            "/buku-saku/dashboard",
            "/buku-saku/panduan-npd",
          ].includes(url.pathname.replace(/\/$/, "")),
        handler: "NetworkFirst",
        options: {
          cacheName: "ruang-aman-offline-pages",
          networkTimeoutSeconds: 3,
          matchOptions: { ignoreSearch: true },
          expiration: {
            maxEntries: 4,
            maxAgeSeconds: 7 * 24 * 60 * 60,
          },
          cacheableResponse: { statuses: [200] },
        },
      },
    ],
  },
});

const apiCorsHeaders = process.env.FRONTEND_ORIGIN
  ? [
      { key: "Access-Control-Allow-Origin", value: process.env.FRONTEND_ORIGIN },
      { key: "Access-Control-Allow-Methods", value: "GET, POST, PATCH, DELETE, OPTIONS" },
      {
        key: "Access-Control-Allow-Headers",
        value: "Authorization, Content-Type",
      },
      { key: "Vary", value: "Origin" },
    ]
  : [];

const nextConfig: NextConfig = {
  ...(isGitHubPagesBuild
    ? {
        output: "export" as const,
        basePath,
        assetPrefix: `${basePath}/`,
        trailingSlash: true,
      }
    : {}),
  ...(!isGitHubPagesBuild && apiCorsHeaders.length > 0
    ? {
        async headers() {
          return [{ source: "/api/:path*", headers: apiCorsHeaders }];
        },
      }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPWA(nextConfig);
