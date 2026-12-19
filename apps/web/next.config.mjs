import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const isStaticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import("next").NextConfig} */
const nextConfig = {
  ...(isStaticExport ? { output: "export", images: { unoptimized: true } } : {}),
  ...(basePath ? { basePath } : {}),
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
