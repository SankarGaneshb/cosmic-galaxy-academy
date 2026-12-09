import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AcademyResourceURI } from "@academy/contracts";

const __dirname = dirname(fileURLToPath(import.meta.url));

const URI_TO_FILE: Record<AcademyResourceURI, string> = {
  "ui://academy/journey": "journey.html",
  "ui://academy/galaxy-studio": "galaxy-studio.html",
  "ui://academy/observation-explorer": "observation-explorer.html",
  "ui://academy/knowledge-check": "knowledge-check.html"
};

export const ACADEMY_UI_RESOURCES: Array<{
  uri: AcademyResourceURI;
  name: string;
  description: string;
}> = [
  {
    uri: "ui://academy/journey",
    name: "Academy Journey & Lesson Explorer",
    description: "Interactive 6-module Cosmic Galaxy Academy journey with adaptive depth control and grounded AI companion."
  },
  {
    uri: "ui://academy/galaxy-studio",
    name: "Galaxy Drawing Studio",
    description: "Interactive conceptual galaxy illustration studio that bridges to authentic Hubble NGC 1300 observations."
  },
  {
    uri: "ui://academy/observation-explorer",
    name: "NGC 1300 Observation Explorer",
    description: "Interactive Hubble ACS/WFC NGC 1300 viewer with provenance, filter breakdown, and evidence-vs-interpretation guidance."
  },
  {
    uri: "ui://academy/knowledge-check",
    name: "Formative Knowledge Check",
    description: "Low-pressure, evidence-grounded formative check for galaxy morphology and observation skills."
  }
];

export function loadMcpUiHtml(uri: AcademyResourceURI): string {
  const file = URI_TO_FILE[uri];
  const bundlePath = resolve(__dirname, "bundles/entries", file);
  return readFileSync(bundlePath, "utf8");
}
