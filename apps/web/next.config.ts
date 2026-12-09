import type { NextConfig } from "next";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: resolve(__dirname, "../.."),
  transpilePackages: [
    "@academy/ai",
    "@academy/content",
    "@academy/contracts",
    "@academy/learning-engine",
    "@academy/ui"
  ]
};

export default nextConfig;
