"use client";

import { useMemo, useState } from "react";
import { tools, categories, type FeatureStatus } from "@/data/feature-registry";

const statusLabel: Record<FeatureStatus, string> = {
  legacy: "Editor",
  available: "Ready to use",
  planned: "Coming soon",
  research: "In development",
};

const glyphs: Record<string, string> = {
  merge: "⇄", split: "⑂", rotate: "↻", pages: "▤", compress: "⌁", stamp: "▧",
  hash: "#", edit: "✎", signature: "✍", shield: "◇", lock: "▣", image: "▧",
  "file-image": "▧", "file-text": "≡", scan: "⌕", braces: "{ }", qr: "▦",
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All tools");
  const visibleTools = useMemo(() => tools.filter((tool) => {
    const matchesCategory = category === "All tools" || tool.category === category;
    const text = (tool.name + " " + tool.description + " " + tool.category).toLowerCase();
    return matchesCategory && text.includes(query.toLowerCase());
  }), [query, category]);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Toolora home"><span className="brand-mark">T</span> toolora</a>
        <nav className="top-links" aria-label="Main navigation"><a href="#tools">Explore tools</a><a href="#privacy">Privacy</a><a className="editor-link" href="/pdf-editor.html">Open PDF editor ↗</a></nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="pulse" /> SIMPLE TOOLS. MORE TIME FOR WHAT MATTERS.</div>
        <h1>Get everyday document work<br /><span>done without the hassle.</span></h1>
        <p>Useful PDF and productivity tools in one clear workspace. No account needed to get started.</p>
        <label className="search-wrap"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What would you like to do? Try “merge PDF”" aria-label="Search tools" /></label>
        <div className="trust-row"><span>✓ Browser-based tools</span><span>✓ No sign-up required</span><span>✓ Local processing for supported tasks</span></div>
      </section>

      <section className="tools-section" id="tools">
        <div className="section-heading"><div><div className="eyebrow muted">TOOL DIRECTORY</div><h2>What do you need to get done?</h2></div><span className="count">{visibleTools.length} tools</span></div>
        <div className="filters" role="group" aria-label="Filter tools by category">
          {categories.map((item) => <button type="button" key={item} className={category === item ? "filter active" : "filter"} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        <div className="tool-grid">
          {visibleTools.map((tool) => <a className="tool-card" href={tool.href ?? "#roadmap"} key={tool.slug}>
            <span className="tool-icon" aria-hidden="true">{glyphs[tool.icon] ?? "◈"}</span>
            <span className="tool-status">{statusLabel[tool.status]}</span>
            <strong>{tool.name}</strong><span className="tool-description">{tool.description}</span>
            <span className="card-arrow" aria-hidden="true">↗</span>
          </a>)}
        </div>
        {visibleTools.length === 0 && <div className="empty-result" role="status">No matching tools found. Try a different search.</div>}
      </section>

      <section className="editor-banner" id="roadmap">
        <div><div className="eyebrow">TOOLORA PDF EDITOR</div><h2>Your documents. Your workspace.</h2><p>Open a PDF to read, annotate, add text or images, and make supported edits directly in your browser.</p></div>
        <a href="/pdf-editor.html">Open PDF editor <span>↗</span></a>
      </section>

      <footer id="privacy"><div className="brand"><span className="brand-mark">T</span> toolora</div><p>Practical tools, with privacy-conscious browser processing.</p><span className="footer-note">Features are labelled by availability. File and device limits may apply.</span></footer>
    </main>
  );
}
