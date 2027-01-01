import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/api/worksheets/*": ["./daily-writing-originals/*.pdf"] },
};
export default nextConfig;
