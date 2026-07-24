import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow your public domain name to pass through the host headers safely
  experimental: {
    allowedOrigins: ['jobportal.sarkar.codes']
  }
};

export default nextConfig;
