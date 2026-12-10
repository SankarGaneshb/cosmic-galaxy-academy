import { MCP_CONTRACT_VERSION } from "@academy/contracts";

export interface ChallengeBridgeContract {
  contractVersion: typeof MCP_CONTRACT_VERSION;
  missionId: string;
  title: string;
  recommendedModuleSlugs: string[];
  webObservationPath: string;
  mcpResourceUri: "ui://academy/observation-explorer";
  boundaryNote: string;
}

export function getChallengeBridgeContract(missionId = "mission-001"): ChallengeBridgeContract {
  if (missionId !== "mission-001") {
    throw new Error(`Unsupported Challenge mission bridge: ${missionId}`);
  }
  return {
    contractVersion: MCP_CONTRACT_VERSION,
    missionId: "mission-001",
    title: "Cosmic Galaxy Challenge — Mission 001 (Hubble ACS NGC 1300)",
    recommendedModuleSlugs: ["read-galaxy-image", "observation-vs-interpretation"],
    webObservationPath: "/observe/ngc-1300",
    mcpResourceUri: "ui://academy/observation-explorer",
    boundaryNote:
      "Optional learning bridge only. Academy progress, checks, and reflections never gate or score Cosmic Galaxy Challenge participation."
  };
}
