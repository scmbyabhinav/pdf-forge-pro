"use client";

import { useMemo, useState } from "react";
import { tools, categories, type FeatureStatus } from "@/data/feature-registry";

const statusLabel: Record<FeatureStatus, string> = {
  legacy: "Editor module",
  available: "Available",
  planned: "Planned",
  research: "In research",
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
        <nav className="top-links"><a href="#tools">All tools</a><a href="#privacy">Privacy-first</a><a className="editor-link" href="/pdf-forge-pro.html">Open PDF editor ↗</a></nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="pulse" /> YOUR DOCUMENT WORKSPACE</div>
        <h1>Every file. Every task.<br /><span>One simple workspace.</span></h1>
        <p>PDF editing, conversion and everyday tools — processed in your browser, with no account required.</p>
        <div className="search-wrap"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search  tools… e.g. merge, rotate, image" aria-label="Search tools" /><kbd>⌘ K</kbd></div>
        <div className="trust-row"><span>✓ Files stay on your device during local processing</span><span>✓ No paid APIs</span><span>✓ No sign-up</span></div>
      </section>

      <section className="tools-section" id="tools">
        <div className="section-heading"><div><div className="eyebrow muted">TOOL DIRECTORY</div><h2>Find your tool</h2></div><span className="count">{visibleTools.length} tools</span></div>
        <div className="filters" role="tablist" aria-label="Tool categories">
          {categories.map((item) => <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item}</button>)}
        </div>
        <div className="tool-grid">
          {visibleTools.map((tool) => <a className="tool-card" href={tool.href ?? "#roadmap"} key={tool.slug}>
            <span className="tool-icon">{glyphs[tool.icon] ?? "◈"}</span>
            <span className="tool-status">{statusLabel[tool.status]}</span>
            <strong>{tool.name}</strong><span className="tool-description">{tool.description}</span>
            <span className="card-arrow">↗</span>
          </a>)}
        </div>
        {visibleTools.length === 0 && <div className="empty-result">No matching tools yet. Try another search.</div>}
      </section>

      <section className="editor-banner" id="roadmap">
        <div><div className="eyebrow">THE TOOLORA EDITOR</div><h2>More than a PDF viewer.</h2><p>Keep using the existing PDF Forge Pro editor while Toolora’s full workspace evolves around it.</p></div>
        <a href="/pdf-forge-pro.html">Open editor <span>↗</span></a>
      </section>

      <footer id="privacy"><div className="brand"><span className="brand-mark">T</span> toolora</div><p>Local-first document tools. No uploads for browser-side operations.</p><span className="footer-note">Tool availability and file-size limits depend on the tool and your device.</span></footer>
    </main>
  );
}
