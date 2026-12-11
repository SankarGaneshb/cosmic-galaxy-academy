import { build } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");

const ENTRIES = [
  "journey",
  "galaxy-studio",
  "observation-explorer",
  "knowledge-check"
];

for (let i = 0; i < ENTRIES.length; i++) {
  const entry = ENTRIES[i];
  await build({
    configFile: false,
    root: rootDir,
    plugins: [react(), viteSingleFile()],
    build: {
      outDir: "dist/bundles",
      emptyOutDir: i === 0,
      rollupOptions: {
        input: {
          [entry]: resolve(rootDir, `entries/${entry}.html`)
        }
      }
    }
  });
}
