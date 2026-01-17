import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "*": ["src/generated/prisma/**", "node_modules/.prisma/client/**"]
  }
};

export default nextConfig;
