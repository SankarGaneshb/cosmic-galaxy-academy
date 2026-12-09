import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: "dist/bundles",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        journey: resolve(__dirname, "entries/journey.html"),
        "galaxy-studio": resolve(__dirname, "entries/galaxy-studio.html"),
        "observation-explorer": resolve(__dirname, "entries/observation-explorer.html"),
        "knowledge-check": resolve(__dirname, "entries/knowledge-check.html")
      }
    }
  }
});
