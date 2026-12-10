import Link from "next/link";
import { getChallengeBridgeContract } from "@academy/learning-engine";

export default function Mission001BridgePage() {
  const bridge = getChallengeBridgeContract("mission-001");

  return (
    <main className="cga-card">
      <span className="cga-badge">Optional Challenge Learning Bridge • {bridge.missionId}</span>
      <h1 style={{ margin: "0.5rem 0" }}>{bridge.title}</h1>
      <p style={{ color: "var(--cga-text-muted)", lineHeight: 1.6 }}>{bridge.boundaryNote}</p>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}>
        <Link href={bridge.webObservationPath} className="cga-btn cga-btn-primary" style={{ textDecoration: "none" }}>
          Open Hubble NGC 1300 Explorer →
        </Link>
        <Link href="/modules/read-galaxy-image" className="cga-btn" style={{ textDecoration: "none" }}>
          Module 4: Read a Galaxy Image
        </Link>
        <Link href="/modules/observation-vs-interpretation" className="cga-btn" style={{ textDecoration: "none" }}>
          Module 5: Observation vs. Interpretation
        </Link>
      </div>
    </main>
  );
}
