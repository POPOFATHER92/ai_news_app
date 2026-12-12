import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 첫 주소로 접속하면 바로 뉴스 대시보드로 보낸다.
  redirects() {
    return Promise.resolve([{ source: "/", destination: "/dashboard", permanent: false }]);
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
