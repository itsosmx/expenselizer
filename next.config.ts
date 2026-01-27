import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "*": ["node_modules/.prisma/client/**"]
  },
  devIndicators: false
};

export default nextConfig;
