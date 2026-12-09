import React from "react";
import { createRoot } from "react-dom/client";
import { GalaxyDrawingStudio } from "@academy/ui";
import "@academy/ui/tokens.css";
import { useAcademyMcpApp } from "./useAcademyMcpApp.js";

function GalaxyStudioMcpApp() {
  const { app, hostConnected } = useAcademyMcpApp("Galaxy Drawing Studio");

  return (
    <main style={{ padding: "1rem", background: "var(--cga-bg)", minHeight: "100vh" }}>
      <GalaxyDrawingStudio
        onTransitionToObservation={() => {
          if (app && hostConnected) {
            void app.callServerTool({
              name: "academy_get_provenance",
              arguments: { assetId: "hst-acs-ngc1300-opo0501a" }
            });
          }
        }}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<GalaxyStudioMcpApp />);
