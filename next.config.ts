import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  output: 'standalone',
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    '.space.chatglm.site',
    '.space-z.ai',
    'localhost',
  ],
  experimental: {
    // Allow large audio file uploads (up to 100MB)
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
};

export default nextConfig;
