import Link from "next/link";

type ToolLandingProps = {
  title: string;
  description: string;
  action: string;
  steps: string[];
  note?: string;
};

export function ToolLanding({ title, description, action, steps, note }: ToolLandingProps) {
  return (
    <main style={{ minHeight: "100vh", background: "#f7f9f7", color: "#17211e", fontFamily: "Inter,system-ui,sans-serif" }}>
      <header style={{ height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 max(22px,calc((100% - 1080px)/2))", background: "#fff", borderBottom: "1px solid #e5ece7" }}>
        <Link href="/" style={{ color: "#176b50", fontWeight: 850, fontSize: 22, textDecoration: "none", letterSpacing: "-1px" }}>toolora</Link>
        <Link href="/#all-tools" style={{ color: "#627169", fontSize: 13, textDecoration: "none" }}>All tools</Link>
      </header>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "72px 22px 90px" }}>
        <div style={{ color: "#176b50", fontSize: 11, fontWeight: 850, letterSpacing: 1.6 }}>FREE BROWSER PDF TOOL</div>
        <h1 style={{ fontSize: "clamp(36px,6vw,58px)", lineHeight: 1.08, letterSpacing: "-2.5px", margin: "14px 0 18px" }}>{title}</h1>
        <p style={{ color: "#64736b", fontSize: 18, lineHeight: 1.7, maxWidth: 720, margin: 0 }}>{description}</p>
        <Link href={`/pdf-tools/?tool=${action}`} style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 30, background: "#176b50", color: "#fff", padding: "14px 20px", borderRadius: 9, fontWeight: 800, textDecoration: "none" }}>Open {title} <span aria-hidden="true">↗</span></Link>
        <section style={{ background: "#fff", border: "1px solid #e2eae4", borderRadius: 16, padding: 26, marginTop: 54 }}>
          <h2 style={{ margin: "0 0 18px", fontSize: 22 }}>How it works</h2>
          <ol style={{ paddingLeft: 22, margin: 0, color: "#53635a", lineHeight: 1.9 }}>
            {steps.map((step, index) => <li key={index} style={{ paddingLeft: 5, marginBottom: 7 }}>{step}</li>)}
          </ol>
        </section>
        <section style={{ marginTop: 28, padding: "4px 2px" }}>
          <h2 style={{ fontSize: 21 }}>Private, local processing</h2>
          <p style={{ color: "#6c7973", lineHeight: 1.8 }}>This tool processes your selected files in your browser. The current workspace does not upload your files or require an account. Browser memory and document complexity can affect performance; check important output files before relying on them.</p>
          {note && <p style={{ color: "#7a6250", lineHeight: 1.7, fontSize: 13 }}>{note}</p>}
        </section>
        <footer style={{ borderTop: "1px solid #e2eae4", marginTop: 55, paddingTop: 20, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", color: "#829087", fontSize: 12 }}>
          <span>© {new Date().getFullYear()} Toolora</span><Link href="/" style={{ color: "#176b50", textDecoration: "none" }}>Back to Toolora home</Link>
        </footer>
      </div>
    </main>
  );
}
