import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn how Toolora handles files and information in its current browser-based PDF workspace.",
};

export default function PrivacyPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#f7f9f7", color: "#17211e", fontFamily: "Inter,system-ui,sans-serif" }}>
      <header style={{ padding: "22px max(22px, calc((100% - 900px) / 2))", background: "#fff", borderBottom: "1px solid #e5ece7" }}>
        <Link href="/" style={{ color: "#176b50", fontWeight: 850, fontSize: 22, textDecoration: "none" }}>toolora</Link>
      </header>
      <article style={{ maxWidth: 900, margin: "0 auto", padding: "56px 22px 90px", lineHeight: 1.8 }}>
        <p style={{ color: "#176b50", fontSize: 11, fontWeight: 850, letterSpacing: 1.5 }}>TOOLORA POLICIES</p>
        <h1 style={{ fontSize: 42, letterSpacing: -1.8 }}>Privacy</h1>
        <p style={{ color: "#65736b" }}>Last updated: December 31, 2026</p>
        <p>Toolora is a browser-based document workspace. This page describes the current public preview and the PDF operations that are presently available.</p>
        <h2>Files and local processing</h2>
        <p>The currently available PDF workspace processes supported documents in your browser using client-side code. Those operations are designed to work on your device; the current workspace does not send the selected document to a Toolora document-processing server. Your browser creates the output file for you to save.</p>
        <p>Some future features may require an account or a server-side service. They must identify that processing path and explain the relevant data handling before you submit a file. Those future services are not represented as active in this preview.</p>
        <h2>Information handled by the website</h2>
        <p>Toolora&apos;s public preview does not currently require account registration to use the available browser tools. The website may be delivered through infrastructure providers that process standard connection and security information when a page is requested. Their handling is governed by their respective terms and privacy notices. We do not claim that the website has no server-side logs.</p>
        <h2>Analytics and advertising</h2>
        <p>The current preview does not intentionally send document contents, document text, passwords or filenames to an analytics service. Do not include sensitive information in support messages or browser screenshots you choose to share.</p>
        <h2>Security and your responsibilities</h2>
        <p>Keep your browser and device up to date. Use trusted devices for sensitive documents, review the output before relying on it, and remember that local processing does not protect a file after you save or share it elsewhere.</p>
        <h2>Children</h2>
        <p>Toolora is a general productivity service and is not designed specifically for children.</p>
        <h2>Changes and contact</h2>
        <p>This notice will be updated when account, email, analytics, payment or server-side processing features are introduced. A dedicated support contact will be published before the public production launch.</p>
        <p style={{ color: "#7b8981", fontSize: 13, marginTop: 38 }}>This preview notice is informational and should receive a jurisdiction-specific legal review before commercial launch.</p>
        <Link href="/" style={{ color: "#176b50", fontWeight: 700 }}>Back to Toolora</Link>
      </article>
    </main>
  );
}
