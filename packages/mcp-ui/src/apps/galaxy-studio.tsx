import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import type { MediaAssetProvenance } from "@academy/contracts";
import { GalaxyDrawingStudio, ObservationExplorer } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

function GalaxyStudioMcpApp() {
  const { app, hostConnected } = useAcademyMcpApp("Galaxy Drawing Studio");
  const [provenance, setProvenance] = useState<MediaAssetProvenance | null>(null);

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh", display: "grid", gap: "1rem" }}>
      <GalaxyDrawingStudio
        onTransitionToObservation={() => {
          if (app && hostConnected) {
            void app
              .callServerTool({
                name: "academy_get_provenance",
                arguments: { assetId: "hst-acs-ngc1300-opo0501a" }
              })
              .then((res) => {
                if (res.structuredContent) {
                  setProvenance(res.structuredContent as MediaAssetProvenance);
                }
              });
          }
        }}
      />
      {provenance && (
        <ObservationExplorer
          provenance={provenance}
          imageSrc={provenance.localAssetPath.startsWith("http") ? provenance.localAssetPath : "https://cdn.esahubble.org/archives/images/screen/opo0501a.jpg"}
        />
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<GalaxyStudioMcpApp />);
