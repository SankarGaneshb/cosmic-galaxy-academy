import type { Metadata } from "next";
import Link from "next/link";
import "@academy/ui/tokens.css";

export const metadata: Metadata = {
  title: "Perandam – Cosmic Galaxy Academy Ψ",
  description:
    "An interactive, self-paced astronomy learning studio where you explore real Hubble galaxy observations."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        style={{ margin: 0, background: "var(--cga-bg)", color: "var(--cga-text)", fontFamily: "var(--cga-font-sans)" }}
      >
        <header
          style={{
            borderBottom: "1px solid var(--cga-border)",
            padding: "0.9rem 1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem"
          }}
        >
          <Link href="/" style={{ color: "var(--cga-text)", textDecoration: "none", fontWeight: 800, fontSize: "1.1rem" }}>
            Perandam – Cosmic Galaxy Academy Ψ
          </Link>
          <nav aria-label="Primary navigation" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/journey" style={{ color: "var(--cga-accent-strong)", textDecoration: "none" }}>Journey</Link>
            <Link href="/studio" style={{ color: "var(--cga-accent-strong)", textDecoration: "none" }}>Galaxy Studio</Link>
            <Link href="/observe/ngc-1300" style={{ color: "var(--cga-accent-strong)", textDecoration: "none" }}>Observe NGC 1300</Link>
            <Link href="/journal" style={{ color: "var(--cga-accent-strong)", textDecoration: "none" }}>Journal</Link>
            <Link href="/mission-001" style={{ color: "var(--cga-accent-strong)", textDecoration: "none" }}>Mission 001</Link>
            <Link href="/privacy" style={{ color: "var(--cga-text-muted)", textDecoration: "none" }}>Privacy &amp; Guest Controls</Link>
          </nav>
        </header>
        <div style={{ maxWidth: "1440px", width: "100%", boxSizing: "border-box", margin: "0 auto", padding: "1.5rem 2rem" }}>{children}</div>
      </body>
    </html>
  );
}
