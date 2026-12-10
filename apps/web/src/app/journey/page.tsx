import Link from "next/link";
import { journey, modules } from "@academy/content";

export default function JourneyPage() {
  return (
    <main>
      <h1>{journey.title}</h1>
      <p style={{ color: "var(--cga-text-muted)", marginBottom: "1.25rem" }}>
        Skip, revisit, or continue freely in any order. No registration or completion gate is required.
      </p>
      <div style={{ display: "grid", gap: "1rem" }}>
        {modules.map((mod) => (
          <section key={mod.id} className="cga-card">
            <span className="cga-badge">
              Module {mod.order} • {mod.status === "mvp_ready" ? "Ready to Explore" : "Extended Exploration"}
            </span>
            <h2 style={{ margin: "0.45rem 0 0.3rem" }}>{mod.title}</h2>
            <p style={{ color: "var(--cga-text-muted)" }}>{mod.subtitle}</p>
            <ul>
              {mod.learningObjectives.map((obj, i) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <Link href={`/modules/${mod.slug}`} className="cga-btn cga-btn-primary" style={{ textDecoration: "none" }}>
                Explore Module
              </Link>
              <Link href={`/checks/${mod.slug}`} className="cga-btn" style={{ textDecoration: "none" }}>
                Practice Questions
              </Link>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
