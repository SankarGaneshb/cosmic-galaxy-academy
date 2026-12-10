import Link from "next/link";
import { journey, modules } from "@academy/content";

export default function HomePage() {
  return (
    <main>
      <section className="cga-card" style={{ marginBottom: "1.5rem" }}>
        <span className="cga-badge">Free to Explore • No Sign-Up Required • Guided Astronomy</span>
        <h1 style={{ margin: "0.6rem 0 0.4rem", fontSize: "1.9rem" }}>{journey.title}</h1>
        <p style={{ color: "var(--cga-text-muted)", lineHeight: 1.6, margin: "0 0 1rem" }}>
          {journey.description}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/studio" className="cga-btn cga-btn-primary" style={{ textDecoration: "none" }}>
            Start in Galaxy Drawing Studio
          </Link>
          <Link href="/observe/ngc-1300" className="cga-btn" style={{ textDecoration: "none" }}>
            Explore Hubble NGC 1300
          </Link>
          <Link href="/journey" className="cga-btn" style={{ textDecoration: "none" }}>
            View All 6 Modules
          </Link>
        </div>
      </section>

      <h2 style={{ marginBottom: "0.9rem" }}>Your 6-Module Galaxy Journey</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1rem" }}>
        {modules.map((mod) => (
          <article key={mod.id} className="cga-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <span className="cga-badge">
                Module {mod.order} • {mod.status === "mvp_ready" ? "Observation Foundations" : "Cosmic Scale Extension"}
              </span>
              <h3 style={{ margin: "0.5rem 0 0.35rem" }}>{mod.title}</h3>
              <p style={{ color: "var(--cga-text-muted)", fontSize: "0.92rem", margin: "0 0 1rem" }}>{mod.subtitle}</p>
            </div>
            <Link href={`/modules/${mod.slug}`} className="cga-btn" style={{ textDecoration: "none", textAlign: "center" }}>
              Open Module →
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
