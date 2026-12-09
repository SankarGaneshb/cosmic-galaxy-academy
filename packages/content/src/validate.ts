import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checks,
  chunks,
  citations,
  journey,
  mediaProvenance,
  modules
} from "./data.js";

export function validateContentIntegrity(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const citationIds = new Set(citations.map((c) => c.id));
  const mediaIds = new Set(mediaProvenance.map((m) => m.id));
  const moduleSlugs = new Set(modules.map((m) => m.slug));

  for (const slug of journey.moduleSlugs) {
    if (!moduleSlugs.has(slug)) {
      errors.push(`Journey references unknown module slug: ${slug}`);
    }
  }

  for (const mod of modules) {
    for (const cid of mod.citationIds) {
      if (!citationIds.has(cid)) {
        errors.push(`Module ${mod.slug} references unknown citation: ${cid}`);
      }
    }
    for (const mid of mod.mediaAssetIds) {
      if (!mediaIds.has(mid)) {
        errors.push(`Module ${mod.slug} references unknown media asset: ${mid}`);
      }
    }
  }

  for (const chk of checks) {
    if (!moduleSlugs.has(chk.moduleSlug)) {
      errors.push(`Check ${chk.id} references unknown module: ${chk.moduleSlug}`);
    }
    for (const cid of chk.citationIds) {
      if (!citationIds.has(cid)) {
        errors.push(`Check ${chk.id} references unknown citation: ${cid}`);
      }
    }
  }

  for (const chunk of chunks) {
    if (!moduleSlugs.has(chunk.moduleSlug)) {
      errors.push(`Chunk ${chunk.id} references unknown module: ${chunk.moduleSlug}`);
    }
    for (const cid of chunk.citationIds) {
      if (!citationIds.has(cid)) {
        errors.push(`Chunk ${chunk.id} references unknown citation: ${cid}`);
      }
    }
  }

  for (const asset of mediaProvenance) {
    if (asset.reviewStatus !== "approved") {
      errors.push(`Media asset ${asset.id} is not approved`);
    }
  }

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const ngcPath = resolve(__dirname, "../assets/ngc1300/ngc1300-opo0501a.jpg");
  if (!existsSync(ngcPath)) {
    errors.push(`Missing local Hubble NGC 1300 asset at ${ngcPath}`);
  }

  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && process.argv[1].endsWith("validate.ts")) {
  const result = validateContentIntegrity();
  if (!result.ok) {
    console.error("Content validation failed:\n" + result.errors.join("\n"));
    process.exit(1);
  }
  console.log(
    `Content validation passed: ${modules.length} modules, ${citations.length} citations, ${mediaProvenance.length} media assets, ${checks.length} checks, ${chunks.length} chunks.`
  );
}
