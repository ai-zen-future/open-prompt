/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@open-prompt/core"],
  output: "standalone",
  poweredByHeader: false,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  experimental: {
    typedRoutes: true,
  },
};

module.exports = nextConfig;
