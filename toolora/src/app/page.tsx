"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { tools, categories, type FeatureStatus } from "@/data/feature-registry";

const statusLabel: Record<FeatureStatus, string> = {
  legacy: "Editor",
  available: "Available now",
  planned: "Coming soon",
  research: "In development",
  limited: "Advanced tool",
};

const icon: Record<string, string> = {
  merge: "⇄", split: "⑂", rotate: "↻", pages: "▤", compress: "⌁", stamp: "▧",
  hash: "#", edit: "✎", signature: "✍", shield: "◇", lock: "▣", image: "▧",
  "file-image": "▧", "file-text": "≡", scan: "⌕", braces: "{ }", qr: "▦",
};

const popularSlugs = ["merge-pdf", "split-pdf", "rotate-pdf", "watermark-pdf", "page-numbers", "image-to-pdf"];

export default function Home() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All tools");
  const visibleTools = useMemo(() => tools.filter((tool) => {
    const matchesCategory = category === "All tools" || tool.category === category;
    const haystack = (tool.name + " " + tool.description + " " + tool.category).toLowerCase();
    return matchesCategory && haystack.includes(query.trim().toLowerCase());
  }), [query, category]);
  const popularTools = tools.filter((tool) => popularSlugs.includes(tool.slug));

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Toolora home"><span className="brand-symbol">t.</span><span>toolora</span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          <details className="tools-menu">
            <summary>Tools <span aria-hidden="true">⌄</span></summary>
            <div className="tools-dropdown">
              <div className="dropdown-heading"><strong>Explore tools</strong><span>Choose a task to get started</span></div>
              <div className="dropdown-groups">
                {categories.filter((item) => item !== "All tools").map((item) => (
                  <div className="dropdown-group" key={item}>
                    <a className="dropdown-category" href="#all-tools" onClick={() => setCategory(item)}>{item}<span>→</span></a>
                    {tools.filter((tool) => tool.category === item).slice(0, 5).map((tool) => (
                      <Link className="dropdown-tool" href={tool.href ?? "#all-tools"} key={tool.slug}>
                        <span>{tool.name}</span><small className={tool.status}>{tool.status === "available" ? "Ready" : tool.status === "limited" ? "Limited" : "Soon"}</small>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <a className="dropdown-all" href="#all-tools">View all {tools.length} tools <span>↗</span></a>
            </div>
          </details>
          <a href="#popular">Popular</a><a href="#why-toolora">Why Toolora</a>
        </nav>
        <a className="header-cta" href="/pdf-tools/">Open PDF tools <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-dot" /> A simpler way to work with documents</div>
          <h1>Make PDFs work<br /><span>for you.</span></h1>
          <p className="hero-lede">Everything you need to manage everyday documents. Quick, clear tools that work right in your browser.</p>
          <div className="hero-search">
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input value={query} onChange={(event) => { setQuery(event.target.value); if (event.target.value) setCategory("All tools"); }} placeholder="What do you want to do?  e.g. merge PDF" aria-label="Search all tools" />
            <span className="search-hint">Search tools</span>
          </div>
          <div className="hero-assurances"><span><b>✓</b> No account required</span><span><b>✓</b> Simple workflows</span><span><b>✓</b> Local processing for supported tools</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of organised documents" role="img">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="doc-shadow" />
          <div className="document-card"><div className="doc-top"><span className="doc-pdf">PDF</span><span className="doc-menu">•••</span></div><div className="doc-title-line" /><div className="doc-line wide" /><div className="doc-line" /><div className="doc-line short" /><div className="doc-chart"><i /><i /><i /><i /><i /></div><div className="doc-line wide lower" /></div>
          <div className="floating-chip chip-merge"><span>⇄</span> Merge files</div>
          <div className="floating-chip chip-check"><span>✓</span> Ready to download</div>
          <div className="art-spark spark-a">✳</div><div className="art-spark spark-b">✦</div>
        </div>
      </section>

      <section className="popular-section" id="popular">
        <div className="section-top"><div><div className="section-eyebrow">GET STARTED</div><h2>Popular PDF tools</h2><p>Common tasks, made refreshingly simple.</p></div><a className="text-link" href="#all-tools">Explore all tools <span>→</span></a></div>
        <div className="popular-grid">
          {popularTools.map((tool) => <a className="popular-card" href={tool.href ?? "#all-tools"} key={tool.slug}>
            <span className="popular-icon">{icon[tool.icon] ?? "◈"}</span><span className="popular-arrow">↗</span>
            <strong>{tool.name}</strong><span>{tool.description}</span>
          </a>)}
        </div>
      </section>

      <section className="directory-section" id="all-tools">
        <div className="section-top directory-heading"><div><div className="section-eyebrow">THE TOOLBOX</div><h2>Find the right tool for the job</h2><p>Browse by task or search for exactly what you need.</p></div><span className="tool-count">{visibleTools.length} tools</span></div>
        <div className="directory-controls">
          <div className="directory-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools..." aria-label="Filter tools" /></div>
          <div className="category-pills" role="group" aria-label="Filter by category">
            {categories.map((item) => <button type="button" key={item} className={category === item ? "category-pill selected" : "category-pill"} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
        </div>
        <div className="directory-grid">
          {visibleTools.map((tool) => <a className="directory-card" href={tool.href ?? "#coming-soon"} key={tool.slug}>
            <span className="directory-icon">{icon[tool.icon] ?? "◈"}</span><span className={"availability " + tool.status}>{statusLabel[tool.status]}</span>
            <strong>{tool.name}</strong><span className="directory-description">{tool.description}</span><span className="directory-arrow">↗</span>
          </a>)}
        </div>
        {visibleTools.length === 0 && <div className="no-results"><strong>No tools found</strong><span>Try a different search term or choose another category.</span><button type="button" onClick={() => { setQuery(""); setCategory("All tools"); }}>Clear filters</button></div>}
      </section>

      <section className="why-section" id="why-toolora">
        <div className="why-intro"><div className="section-eyebrow">MADE FOR EVERYDAY WORK</div><h2>Less wrestling with files.<br /><span>More time for everything else.</span></h2><p>Toolora brings useful document tasks together in one straightforward place. No complicated setup. No learning curve for the basics.</p></div>
        <div className="benefit-list">
          <div className="benefit"><span className="benefit-icon">◎</span><div><strong>Clear by design</strong><p>Each tool guides you through the task, step by step.</p></div></div>
          <div className="benefit"><span className="benefit-icon">⌁</span><div><strong>Work in your browser</strong><p>Supported operations run locally on your device. File and device limits can apply.</p></div></div>
          <div className="benefit"><span className="benefit-icon">↗</span><div><strong>Useful, not overwhelming</strong><p>Start with everyday essentials and discover more tools as you need them.</p></div></div>
        </div>
      </section>

      <section className="editor-promo">
        <div><div className="section-eyebrow">NEED MORE CONTROL?</div><h2>Open the Toolora PDF editor</h2><p>Read, annotate and make supported changes to a PDF in your browser.</p></div>
        <a href="/pdf-editor.html">Launch PDF editor <span>↗</span></a>
      </section>

      <section className="faq-section">
        <div><div className="section-eyebrow">GOOD TO KNOW</div><h2>Questions, answered.</h2></div>
        <div className="faq-list">
          <details><summary>Do I need to create an account?</summary><p>No account is required to use the currently available tools.</p></details>
          <details><summary>Are my files uploaded?</summary><p>Supported browser-side operations process files locally. Some future services may have different processing requirements; Toolora will identify those clearly before use.</p></details>
          <details><summary>Does Toolora work on phones?</summary><p>The website is designed to adapt to mobile screens. Complex PDF tasks may work better on a desktop or tablet, depending on your device and document.</p></details>
          <details><summary>Are all tools available today?</summary><p>No. Tools are labelled as available, editor, coming soon or in development. We only want to mark a tool as ready after it has been tested.</p></details>
        </div>
      </section>

      <footer className="site-footer" id="coming-soon">
        <div className="footer-main"><Link className="brand footer-brand" href="/"><span className="brand-symbol">t.</span><span>toolora</span></Link><p>Everyday document tasks, made simpler.</p><a href="#all-tools">Explore tools</a><a href="/pdf-tools/">PDF workspace</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Toolora</span><span>Built for useful work. Designed with care.</span></div>
      </footer>
    </main>
  );
}
