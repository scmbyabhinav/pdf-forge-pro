import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f7f9f7", color: "#17251f", fontFamily: "system-ui,sans-serif" }}>
      <section style={{ maxWidth: 520, textAlign: "center", background: "#fff", padding: 36, borderRadius: 18, border: "1px solid #e7ece8" }}>
        <div style={{ color: "#187454", fontWeight: 850, fontSize: 18 }}>toolora</div>
        <p style={{ color: "#187454", fontWeight: 800, letterSpacing: 2, fontSize: 12 }}>404 · PAGE NOT FOUND</p>
        <h1 style={{ fontSize: 34, letterSpacing: -1.5 }}>This page went missing.</h1>
        <p style={{ color: "#69776f", lineHeight: 1.7 }}>The address may be incorrect or the page may have moved. Head back to the Toolora workspace to continue.</p>
        <Link href="/" style={{ display: "inline-block", marginTop: 12, padding: "12px 18px", background: "#187454", color: "#fff", textDecoration: "none", borderRadius: 8, fontWeight: 700 }}>Back to Toolora</Link>
      </section>
    </main>
  );
}
