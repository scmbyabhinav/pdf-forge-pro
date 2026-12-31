import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using Toolora's current browser-based document tools.",
};

export default function TermsPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#f7f9f7", color: "#17211e", fontFamily: "Inter,system-ui,sans-serif" }}>
      <header style={{ padding: "22px max(22px, calc((100% - 900px) / 2))", background: "#fff", borderBottom: "1px solid #e5ece7" }}>
        <Link href="/" style={{ color: "#176b50", fontWeight: 850, fontSize: 22, textDecoration: "none" }}>toolora</Link>
      </header>
      <article style={{ maxWidth: 900, margin: "0 auto", padding: "56px 22px 90px", lineHeight: 1.8 }}>
        <p style={{ color: "#176b50", fontSize: 11, fontWeight: 850, letterSpacing: 1.5 }}>TOOLORA POLICIES</p>
        <h1 style={{ fontSize: 42, letterSpacing: -1.8 }}>Terms of Use</h1>
        <p style={{ color: "#65736b" }}>Last updated: December 31, 2026</p>
        <p>These terms describe use of the current Toolora public preview. By using the site, you agree to use it responsibly and in accordance with applicable law.</p>
        <h2>Permitted use</h2>
        <p>You may use the available tools for documents and images you own or are authorised to process. You are responsible for ensuring that your use does not violate privacy, intellectual-property, confidentiality or other legal rights.</p>
        <h2>Available tools and limitations</h2>
        <p>Tool availability is shown in the product directory. Browser capacity, file complexity and device memory can affect processing. Some tools have file, page or batch limits. Features marked as planned, in development or advanced may have limitations and should not be treated as equivalent to a fully featured desktop publishing or document compliance application.</p>
        <p>Toolora does not currently provide genuine PDF compression, OCR, Office document conversion, secure redaction or certificate-backed digital signatures. A visual whiteout or drawn signature in the legacy editor is not a substitute for those security or legal functions.</p>
        <h2>Your files and outputs</h2>
        <p>For the currently available browser-local operations, files are processed in your browser and output is saved through your browser. You are responsible for checking the output, preserving your originals and keeping backup copies. Do not rely on an unverified output for legal, regulatory, medical, financial or safety-critical decisions.</p>
        <h2>Prohibited use</h2>
        <p>Do not use Toolora to process unlawful material, infringe another person&apos;s rights, distribute malware, interfere with the service or attempt unauthorised access to its infrastructure.</p>
        <h2>Service availability</h2>
        <p>This is a preview service. Features may change, be unavailable or be withdrawn. The preview is provided without a promise of uninterrupted availability or fitness for a particular purpose, to the extent permitted by applicable law.</p>
        <h2>Liability and updates</h2>
        <p>To the extent permitted by law, you use the preview at your own risk. These terms will be revised before paid plans or production accounts are launched and should receive jurisdiction-specific legal review.</p>
        <Link href="/" style={{ color: "#176b50", fontWeight: 700 }}>Back to Toolora</Link>
      </article>
    </main>
  );
}
