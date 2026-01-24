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
  typedRoutes: true,
  experimental: {
    // Add any experimental features here if needed
  },
};

module.exports = nextConfig;
