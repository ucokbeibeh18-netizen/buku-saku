import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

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
          (url.pathname === "/dashboard" ||
            url.pathname === "/panduan-npd"),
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

const nextConfig: NextConfig = {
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
