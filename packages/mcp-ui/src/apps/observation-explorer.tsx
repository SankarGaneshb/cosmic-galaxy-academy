import React from "react";
import { createRoot } from "react-dom/client";
import type { MediaAssetProvenance } from "@academy/contracts";
import { ObservationExplorer } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

const DEFAULT_PROVENANCE: MediaAssetProvenance = {
  id: "hst-acs-ngc1300-opo0501a",
  title: "Hubble ACS/WFC Mosaic of Barred Spiral Galaxy NGC 1300",
  targetObject: "NGC 1300 (Barred Spiral Galaxy in Eridanus)",
  contentKind: "authentic_observation",
  observatory: "Hubble Space Telescope (HST)",
  instrument: "Advanced Camera for Surveys, Wide Field Channel (ACS/WFC)",
  filters: ["F435W (Blue)", "F555W (Green)", "F814W (Near-IR)", "F658N (H-alpha)"],
  releaseId: "opo0501a",
  sourceUrl: "https://esahubble.org/images/opo0501a/",
  localAssetPath: "https://cdn.esahubble.org/archives/images/screen/opo0501a.jpg",
  sha256: "2545384BEA9E6D6C1BF15031CB1A20548A4E4B66EDBFD61E5A9A33C5F52065B7",
  dimensions: { width: 6637, height: 3787 },
  fieldOfViewArcmin: "5.54 x 3.16 arcminutes",
  licence: "CC BY 4.0",
  requiredCredit: "NASA, ESA, and The Hubble Heritage Team (STScI/AURA)",
  processingNotes: "Processed colour-composite mosaic; stretched RGB intensities are not calibrated flux units.",
  knownArtefacts: ["4-point diffraction spikes on foreground Milky Way stars", "Dust obscuration", "No embedded WCS"],
  unsupportedInferences: ["Exact stellar mass", "Redshift", "Exact star-formation rate"],
  reviewedBy: "S Sivanandan",
  reviewStatus: "approved"
};

function ObservationMcpApp() {
  const { toolData } = useAcademyMcpApp("NGC 1300 Observation Explorer");
  const provenance = (toolData as MediaAssetProvenance | null) ?? DEFAULT_PROVENANCE;

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh" }}>
      <ObservationExplorer
        provenance={provenance}
        imageSrc={provenance.localAssetPath.startsWith("http") ? provenance.localAssetPath : "https://cdn.esahubble.org/archives/images/screen/opo0501a.jpg"}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<ObservationMcpApp />);
