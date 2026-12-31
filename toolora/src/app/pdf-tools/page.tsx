"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { parsePageRanges } from "@/engines/pdf/page-ranges.mjs";
import {
  addPageNumbers,
  imagesToPdf,
  cropPdfPages,
  deletePdfPages,
  extractPdfPages,
  mergePdfs,
  reorderPdfPages,
  rotatePdfPages,
  splitPdf,
  watermarkPdf,
} from "@/engines/pdf/operations";

type Action = "merge" | "split" | "extract" | "delete" | "rotate" | "reorder" | "crop" | "watermark" | "numbers" | "image" | "imagePdf";
const tools: { id: Action; title: string; detail: string; symbol: string }[] = [
  { id: "merge", title: "Merge", detail: "Combine PDFs in your chosen order", symbol: "＋" },
  { id: "split", title: "Split", detail: "Create separate PDFs from ranges", symbol: "↗" },
  { id: "extract", title: "Extract pages", detail: "Save selected pages as a new PDF", symbol: "▤" },
  { id: "delete", title: "Delete pages", detail: "Remove selected pages and save the rest", symbol: "−" },
  { id: "rotate", title: "Rotate", detail: "Turn selected pages", symbol: "↻" },
  { id: "reorder", title: "Reorder", detail: "Change the page sequence", symbol: "⇅" },
  { id: "crop", title: "Crop (advanced)", detail: "Set a page boundary using PDF-point coordinates", symbol: "⌗" },
  { id: "watermark", title: "Watermark", detail: "Stamp text onto selected pages", symbol: "◈" },
  { id: "numbers", title: "Page numbers", detail: "Add sequential page numbers", symbol: "#" },
  { id: "image", title: "PDF to images", detail: "Export selected pages as PNG images", symbol: "▧" },
  { id: "imagePdf", title: "Image to PDF", detail: "Combine JPG and PNG images into a PDF", symbol: "▤" },
];

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function savePdf(bytes: Uint8Array, filename: string) {
  saveBlob(new Blob([new Uint8Array(bytes).buffer], { type: "application/pdf" }), filename);
}

async function saveZip(files: { name: string; data: Blob | Uint8Array }[], filename: string) {
  const zip = new JSZip();
  for (const file of files) zip.file(file.name, file.data);
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 4 } });
  saveBlob(blob, filename);
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const routeActions: Record<string, Action> = {
  merge: "merge", split: "split", rotate: "rotate", reorder: "reorder",
  watermark: "watermark", numbers: "numbers", image: "image", imagePdf: "imagePdf",
  extract: "extract", delete: "delete", crop: "crop",
};

function initialAction(): Action {
  if (typeof window === "undefined") return "merge";
  const requested = new URLSearchParams(window.location.search).get("tool");
  return requested && routeActions[requested] ? routeActions[requested] : "merge";
}

export default function PdfToolsPage() {
  const [action, setAction] = useState<Action>(initialAction);
  const [files, setFiles] = useState<File[]>([]);
  const [pageCounts, setPageCounts] = useState<number[]>([]);
  const [selection, setSelection] = useState("1-3");
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [order, setOrder] = useState("3, 1, 2");
  const [watermark, setWatermark] = useState("TOOLORA");
  const [startAt, setStartAt] = useState("1");
  const [cropBox, setCropBox] = useState({ x: "0", y: "0", width: "500", height: "700" });
  const [busy, setBusy] = useState(false);
  const [processingStep, setProcessingStep] = useState("");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const [previewState, setPreviewState] = useState<{ key: string; items: { page: number; image: string }[]; message: string } | null>(null);
  const previewKey = useMemo(() => action + ":" + files.map((file) => file.name + ":" + file.size + ":" + file.lastModified).join("|"), [action, files]);
  const previews = previewState?.key === previewKey ? previewState.items : [];
  const previewMessage = previewState?.key === previewKey ? previewState.message : "";
  const inputRef = useRef<HTMLInputElement>(null);

  const totalPages = useMemo(() => pageCounts.reduce((sum, count) => sum + count, 0), [pageCounts]);
  const needsSelection = !["merge", "reorder", "imagePdf"].includes(action);
  const selectedPreviewPages = useMemo(() => {
    if (!needsSelection || action === "imagePdf" || !pageCounts[0]) return new Set<number>();
    try { return new Set(parsePageRanges(selection.replace(/;/g, ","), pageCounts[0]).map((page) => page + 1)); }
    catch { return new Set<number>(); }
  }, [action, needsSelection, pageCounts, selection]);
  function togglePreviewPage(page: number) {
    const next = new Set(selectedPreviewPages);
    if (next.has(page)) next.delete(page); else next.add(page);
    const ordered = [...next].sort((a, b) => a - b);
    setSelection(action === "split" ? ordered.join("; ") : ordered.join(", "));
    setMessage("");
  }

  useEffect(() => {
    let cancelled = false;
    if (action === "imagePdf" && files.length) {
      const imagePreviews = files.slice(0, 12).map((file, index) => ({
        page: index + 1,
        image: URL.createObjectURL(file),
      }));
      queueMicrotask(() => {
        if (!cancelled) {
          setPreviewState({ key: previewKey, items: imagePreviews, message: files.length > 12 ? "Showing first 12 of " + files.length + " images." : "" });
        } else {
          imagePreviews.forEach((preview) => URL.revokeObjectURL(preview.image));
        }
      });
      return () => {
        cancelled = true;
        imagePreviews.forEach((preview) => URL.revokeObjectURL(preview.image));
      };
    }
    const file = files[0];
    if (!file) return;
    async function renderPreviews() {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file!.arrayBuffer()) });
        try {
          const document = await loadingTask.promise;
          const results: { page: number; image: string }[] = [];
          const limit = Math.min(document.numPages, 12);
          for (let pageNumber = 1; pageNumber <= limit; pageNumber += 1) {
            if (cancelled) return;
            const page = await document.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 0.34 });
            const canvas = window.document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const context = canvas.getContext("2d");
            if (!context) continue;
            await page.render({ canvas, canvasContext: context, viewport }).promise;
            results.push({ page: pageNumber, image: canvas.toDataURL("image/jpeg", 0.78) });
            page.cleanup();
            canvas.width = 0;
            canvas.height = 0;
          }
          if (!cancelled) {
            setPreviewState({ key: previewKey, items: results, message: document.numPages > limit ? "Showing first " + limit + " of " + document.numPages + " pages." : "" });
          }
        } finally {
          await loadingTask.destroy().catch(() => undefined);
        }
      } catch {
        if (!cancelled) setPreviewState({ key: previewKey, items: [], message: "Preview unavailable for this PDF. You can still try processing it." });
      }
    }
    void renderPreviews();
    return () => { cancelled = true; };
  }, [files, action, previewKey]);
  async function addFiles(incoming: File[]) {
    if (action === "imagePdf") {
      const images = incoming.filter((file) =>
        file.type === "image/png" || file.type === "image/jpeg" ||
        /\\.(png|jpe?g)$/i.test(file.name)
      );
      if (!images.length) { setMessage("Choose JPG or PNG image files."); return; }
      const next = [...files, ...images];
      if (next.length > 20) { setMessage("Choose no more than 20 images at a time."); return; }
      if (next.some((file) => file.size > 25 * 1024 * 1024)) { setMessage("Each image must be 25 MB or smaller."); return; }
      if (next.reduce((sum, file) => sum + file.size, 0) > 100 * 1024 * 1024) {
        setMessage("The combined image size must be 100 MB or less.");
        return;
      }
      setFiles(next);
      setPageCounts(next.map(() => 1));
      setMessage("");
      return;
    }
    const pdfs = incoming.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (!pdfs.length) { setMessage("Please choose PDF files."); return; }
    const oversized = pdfs.find((file) => file.size > 100 * 1024 * 1024);
    if (oversized) { setMessage("Each PDF must be 100 MB or smaller for this browser workspace."); return; }
    const next = action === "merge" ? [...files, ...pdfs] : [pdfs[pdfs.length - 1]];
    if (next.length > 10) { setMessage("You can merge up to 10 PDF files at a time."); return; }
    setMessage("Reading PDF details…");
    try {
      const counts = await Promise.all(next.map(async (file) => {
        const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
        const headerText = new TextDecoder("latin1").decode(header);
        if (!headerText.includes("%PDF-")) throw new Error("A selected file is not a valid PDF.");
        const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
        return doc.getPageCount();
      }));
      const totalPages = counts.reduce((sum, count) => sum + count, 0);
      if (totalPages > 500) throw new Error("This workspace currently supports up to 500 pages across the selected files.");
      setFiles(next);
      setPageCounts(counts);
      setMessage("");
    } catch (error) {
      setPageCounts([]);
      setMessage(error instanceof Error ? error.message : "One file could not be read. It may be password-protected or damaged.");
    }
  }

  function removeFile(index: number) {
    const next = files.filter((_, i) => i !== index);
    setFiles(next);
    setPageCounts(pageCounts.filter((_, i) => i !== index));
    setMessage("");
  }
  function moveFile(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= files.length) return;
    const nextFiles = [...files];
    const nextCounts = [...pageCounts];
    [nextFiles[index], nextFiles[target]] = [nextFiles[target], nextFiles[index]];
    [nextCounts[index], nextCounts[target]] = [nextCounts[target], nextCounts[index]];
    setFiles(nextFiles);
    setPageCounts(nextCounts);
  }

  async function run() {
    setMessage("");
    if (!files.length) { setMessage(action === "imagePdf" ? "Add at least one JPG or PNG image." : "Add a PDF to get started."); return; }
    if (files.some((file) => file.size > 100 * 1024 * 1024)) { setMessage("Each PDF must be 100 MB or smaller."); return; }
    if (action === "reorder" && files[0] && order.split(",").length !== pageCounts[0]) { setMessage("Enter every page number exactly once in the desired order."); return; }
    setBusy(true);
    setProcessingStep("Preparing files in your browser…");
    try {
      setProcessingStep(action === "image" ? "Rendering PDF pages into images…" : action === "split" ? "Creating PDF sections…" : action === "merge" ? "Combining PDF documents…" : action === "imagePdf" ? "Building a PDF from your images…" : "Applying your changes…");
      if (action === "imagePdf") {
        const imageInputs = files.map((file) => ({
          data: file,
          mimeType: (file.type === "image/png" || /\\.png$/i.test(file.name) ? "image/png" : "image/jpeg") as "image/png" | "image/jpeg",
        }));
        savePdf(await imagesToPdf(imageInputs), "toolora-images.pdf");
      } else if (action === "merge") {
        if (files.length < 2) throw new Error("Add at least two PDFs to merge.");
        savePdf(await mergePdfs(files), "toolora-merged.pdf");
      } else {
        if (files.length !== 1) throw new Error("This operation uses one PDF at a time.");
        const file = files[0];
        if (action === "extract") savePdf(await extractPdfPages(file, selection), "toolora-extracted.pdf");
        else if (action === "delete") savePdf(await deletePdfPages(file, selection), "toolora-pages-deleted.pdf");
        else if (action === "split") {
          const outputs = await splitPdf(file, selection.split(";").map((part) => part.trim()).filter(Boolean));
          await saveZip(outputs.map((bytes, index) => ({ name: `toolora-part-${index + 1}.pdf`, data: bytes })), "toolora-split-pdfs.zip");
        } else if (action === "rotate") savePdf(await rotatePdfPages(file, selection, rotation), "toolora-rotated.pdf");
        else if (action === "reorder") {
          const pageOrder = order.split(",").map((part) => Number(part.trim()));
          savePdf(await reorderPdfPages(file, pageOrder), "toolora-reordered.pdf");
        } else if (action === "watermark") savePdf(await watermarkPdf(file, selection, watermark), "toolora-watermarked.pdf");
        else if (action === "numbers") savePdf(await addPageNumbers(file, selection, Number(startAt)), "toolora-numbered.pdf");
        else if (action === "image") {
          const selectedPages = parsePageRanges(selection, pageCounts[0] ?? 0).map((index) => index + 1);
          const imageOutputs: { name: string; data: Blob }[] = [];
          const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
          pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
          const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
          const pdf = await loadingTask.promise;
          try {
            for (const pageNumber of selectedPages) {
              const page = await pdf.getPage(pageNumber);
              const viewport = page.getViewport({ scale: 1.5 });
              const canvas = window.document.createElement("canvas");
              canvas.width = Math.ceil(viewport.width);
              canvas.height = Math.ceil(viewport.height);
              const context = canvas.getContext("2d");
              if (!context) throw new Error("Canvas rendering is unavailable in this browser.");
              await page.render({ canvas, canvasContext: context, viewport }).promise;
              const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not export this page as an image.")), "image/png");
              });
              imageOutputs.push({ name: `toolora-page-${pageNumber}.png`, data: blob });
              page.cleanup();
              canvas.width = 0;
              canvas.height = 0;
            }
          } finally {
            await loadingTask.destroy();
          }
          if (imageOutputs.length === 1) saveBlob(imageOutputs[0].data, imageOutputs[0].name);
          else await saveZip(imageOutputs, "toolora-pdf-images.zip");
        } else {
          savePdf(await cropPdfPages(file, selection, {
            x: Number(cropBox.x), y: Number(cropBox.y), width: Number(cropBox.width), height: Number(cropBox.height),
          }), "toolora-cropped.pdf");
        }
      }
      setMessage(action === "split" ? "Done — your split PDF files are ready." : action === "image" ? "Done — your PNG page images are ready." : action === "imagePdf" ? "Done — your PDF made from images is ready." : "Done — your browser has prepared the PDF download.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The PDF could not be processed.");
    } finally { setBusy(false); setProcessingStep(""); }
  }

  const active = tools.find((tool) => tool.id === action)!;
  const fieldStyle: React.CSSProperties = { width: "100%", padding: "12px 13px", border: "1px solid #dce5df", borderRadius: 9, background: "#fff", color: "#17211e", font: "inherit" };
  const labelStyle: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8 };

  return (
    <main style={{ minHeight: "100vh", background: "#f7f9f7", color: "#17211e", fontFamily: "Inter,system-ui,sans-serif" }}>
      <header style={{ height: 68, background: "#fff", borderBottom: "1px solid #e6ece8", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 max(22px,calc((100% - 1160px)/2))" }}>
        <Link href="/" style={{ display: "flex", gap: 9, alignItems: "center", fontWeight: 850, fontSize: 22, letterSpacing: "-1px", color: "#176b50", textDecoration: "none" }}><span style={{ background: "#176b50", color: "#fff", borderRadius: 8, padding: "3px 8px", fontSize: 17 }}>T</span>toolora</Link>
        <nav className="workspace-nav" aria-label="Workspace navigation">
          <details className="workspace-tools-menu">
            <summary>Choose a tool <span aria-hidden="true">⌄</span></summary>
            <div className="workspace-tools-dropdown">
              <strong>PDF workspace</strong>
              <p>Switch tasks without leaving your files behind.</p>
              <div className="workspace-tool-options">
                {tools.map((tool) => (
                  <button type="button" key={tool.id} className={action === tool.id ? "workspace-tool-option active" : "workspace-tool-option"} onClick={(event) => { setAction(tool.id); setMessage(""); event.currentTarget.closest("details")?.removeAttribute("open"); }}>
                    <span className="workspace-tool-symbol">{tool.symbol}</span><span><b>{tool.title}</b><small>{tool.detail}</small></span>{action === tool.id ? <span aria-label="Selected">✓</span> : null}
                  </button>
                ))}
              </div>
            </div>
          </details>
          <Link href="/" className="workspace-home-link">All tools ↗</Link>
        </nav>
      </header>

      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "36px 22px 70px" }}>
        <div style={{ fontSize: 12, color: "#7b8981", marginBottom: 20 }}><Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link> / PDF tools</div>
        <div style={{ textAlign: "center", margin: "0 auto 30px" }}>
          <div style={{ color: "#176b50", fontSize: 11, fontWeight: 800, letterSpacing: 1.5 }}>YOUR PDF WORKSPACE</div>
          <h1 style={{ fontSize: "clamp(32px,5vw,46px)", letterSpacing: "-2px", margin: "10px 0 9px" }}>{active.title} PDF files</h1>
          <p style={{ color: "#6c7974", fontSize: 14, margin: 0 }}>Simple tools. No account. Your files stay on this device.</p>
        </div>

        <div className="workspace-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(280px,.8fr)", gap: 20, alignItems: "start" }}>
          <section style={{ background: "#fff", border: "1px solid #e3eae5", borderRadius: 16, padding: 22, boxShadow: "0 8px 28px #17211e08" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 16 }}>
              <h2 style={{ fontSize: 17, margin: 0 }}>{action === "imagePdf" ? "1. Add your images" : "1. Add your PDF files"}</h2>
              <span style={{ fontSize: 11, color: "#7a8981" }}>{action === "imagePdf" ? "JPG or PNG" : "PDF only"}</span>
            </div>
            <button type="button" onClick={() => inputRef.current?.click()} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => { event.preventDefault(); if (!dragging) setDragging(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); void addFiles(Array.from(event.dataTransfer.files)); }} style={{ width: "100%", minHeight: 190, border: `2px dashed ${dragging ? "#176b50" : "#b9d3c4"}`, borderRadius: 13, background: dragging ? "#eff8f2" : "#f8fbf9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#176b50", padding: 18 }}>
              <span style={{ fontSize: 38, lineHeight: 1 }}>⇧</span>
              <strong style={{ marginTop: 12, fontSize: 16 }}>{action === "imagePdf" ? "Drop JPG or PNG images here" : "Drop PDF files here"}</strong>
              <span style={{ color: "#78867e", fontSize: 12, marginTop: 6 }}>or click to browse your device</span>
              <span style={{ background: "#176b50", color: "#fff", borderRadius: 7, padding: "9px 15px", fontSize: 12, fontWeight: 750, marginTop: 15 }}>{action === "imagePdf" ? "Choose images" : "Choose PDF files"}</span>
            </button>
            <input ref={inputRef} type="file" accept={action === "imagePdf" ? "image/png,image/jpeg,.png,.jpg,.jpeg" : "application/pdf,.pdf"} multiple={action === "merge" || action === "imagePdf"} onChange={(event) => { void addFiles(Array.from(event.target.files ?? [])); event.currentTarget.value = ""; }} style={{ display: "none" }} />
            {files.length > 0 && <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12, color: "#68766f", marginBottom: 8 }}><strong style={{ color: "#26342d" }}>Selected files ({files.length})</strong><span style={{ display: "flex", alignItems: "center", gap: 10 }}>{totalPages ? `${totalPages} pages total` : ""}<button type="button" onClick={() => { setFiles([]); setPageCounts([]); setPreviewState(null); setMessage(""); }} style={{ border: 0, background: "transparent", color: "#176b50", fontSize: 11, fontWeight: 750, cursor: "pointer" }}>Clear all</button></span></div>
              {files.map((file, index) => <div key={`${file.name}-${index}`} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 12px", border: "1px solid #e8eee9", borderRadius: 9, marginTop: 7 }}>
                <span style={{ fontSize: 21, color: "#c75b50" }}>▤</span><div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</div><div style={{ color: "#859189", fontSize: 11, marginTop: 3 }}>{formatSize(file.size)}{pageCounts[index] ? ` · ${pageCounts[index]} pages` : ""}</div></div>
                {action === "merge" && <div style={{ display: "flex", gap: 2 }}><button type="button" onClick={() => moveFile(index, -1)} disabled={index === 0} aria-label="Move file up" style={{ border: 0, background: "transparent", color: index === 0 ? "#cbd4ce" : "#62766a", cursor: index === 0 ? "default" : "pointer" }}>↑</button><button type="button" onClick={() => moveFile(index, 1)} disabled={index === files.length - 1} aria-label="Move file down" style={{ border: 0, background: "transparent", color: index === files.length - 1 ? "#cbd4ce" : "#62766a", cursor: index === files.length - 1 ? "default" : "pointer" }}>↓</button></div>}
                <button type="button" onClick={() => removeFile(index)} aria-label="Remove file" style={{ border: 0, background: "transparent", color: "#8b9690", fontSize: 20, cursor: "pointer" }}>×</button>
              </div>)}
            </div>}
            <div style={{ display: "flex", gap: 8, alignItems: "center", color: "#718078", fontSize: 11, marginTop: 17 }}><span style={{ color: "#176b50" }}>▣</span> Files are processed locally in your browser and are not uploaded.
            </div>
            {files.length > 0 && <div style={{ marginTop: 22, borderTop: "1px solid #edf1ee", paddingTop: 17 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 11 }}><strong style={{ fontSize: 13 }}>Page preview</strong><span style={{ color: "#8a968f", fontSize: 10 }}>First PDF</span></div>
              {needsSelection && action !== "imagePdf" && <p style={{ color: "#718078", fontSize: 10, margin: "-3px 0 10px" }}>Tap page thumbnails to select or deselect pages. Selected pages are reflected in the page range field.</p>}
              {previews.length > 0 ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(86px,1fr))", gap: 9 }}>
                {previews.map((preview) => { const selected = selectedPreviewPages.has(preview.page); return <button key={preview.page} type="button" onClick={() => needsSelection && action !== "imagePdf" ? togglePreviewPage(preview.page) : undefined} aria-pressed={needsSelection && action !== "imagePdf" ? selected : undefined} aria-label={needsSelection && action !== "imagePdf" ? `${selected ? "Deselect" : "Select"} page ${preview.page}` : `Preview of page ${preview.page}`} title={needsSelection && action !== "imagePdf" ? `${selected ? "Selected" : "Select"} page ${preview.page}` : `Page ${preview.page}`} style={{ border: `2px solid ${selected ? "#238456" : "#e5ebe7"}`, borderRadius: 9, background: selected ? "#eff8f2" : "#f7f9f7", padding: 6, textAlign: "center", cursor: needsSelection && action !== "imagePdf" ? "pointer" : "default", position: "relative" }}><Image src={preview.image} unoptimized width={86} height={112} alt={"Page " + preview.page + " preview"} style={{ width: "100%", height: 112, objectFit: "contain", background: "#fff", borderRadius: 3 }} /><span style={{ display: "block", fontSize: 10, color: selected ? "#176b50" : "#718078", fontWeight: selected ? 800 : 500, marginTop: 5 }}>Page {preview.page}{selected ? " · Selected" : ""}</span></button>; })}
              </div> : <p style={{ color: "#849188", fontSize: 11, margin: 0 }}>{previewMessage || "Preparing page thumbnails…"}</p>}
              {previewMessage && previews.length > 0 && <p style={{ color: "#849188", fontSize: 10, margin: "8px 0 0" }}>{previewMessage}</p>}
            </div>}
          </section>

          <section style={{ background: "#fff", border: "1px solid #e3eae5", borderRadius: 16, padding: 22 }}>
            <h2 style={{ fontSize: 17, margin: "0 0 17px" }}>2. Settings</h2>
            {needsSelection && <div style={{ marginBottom: 17 }}>
              <label htmlFor="page-selection" style={labelStyle}>{action === "split" ? "Ranges for separate files" : "Pages to process"}</label>
              <input id="page-selection" value={selection} onChange={(event) => setSelection(event.target.value)} style={fieldStyle} placeholder={action === "split" ? "1-2; 3-5; 6" : "1-3, 5, 8-9"} />
              <p style={{ color: "#839087", fontSize: 11, lineHeight: 1.5, margin: "6px 0 0" }}>{action === "split" ? "Separate output ranges with semicolons." : "Use page numbers and ranges, for example 1-3, 5."}</p>
            </div>}
            {action === "rotate" && <div style={{ marginBottom: 17 }}><label style={labelStyle} htmlFor="rotation">Rotation angle</label><select id="rotation" value={rotation} onChange={(event) => setRotation(Number(event.target.value) as 90 | 180 | 270)} style={fieldStyle}><option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>270° clockwise</option></select></div>}
            {action === "reorder" && <div style={{ marginBottom: 17 }}><label style={labelStyle} htmlFor="page-order">New page order</label><input id="page-order" value={order} onChange={(event) => setOrder(event.target.value)} style={fieldStyle} placeholder="3, 1, 2" /><p style={{ color: "#839087", fontSize: 11 }}>List every page once, in the desired order.</p></div>}
            {action === "watermark" && <div style={{ marginBottom: 17 }}><label style={labelStyle} htmlFor="watermark-text">Watermark text</label><input id="watermark-text" value={watermark} onChange={(event) => setWatermark(event.target.value)} style={fieldStyle} /></div>}
            {action === "numbers" && <div style={{ marginBottom: 17 }}><label style={labelStyle} htmlFor="number-start">Start numbering at</label><input id="number-start" type="number" min="0" value={startAt} onChange={(event) => setStartAt(event.target.value)} style={fieldStyle} /></div>}
            {action === "crop" && <div style={{ marginBottom: 17 }}><label style={labelStyle}>Crop rectangle (PDF points)</label><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>{(["x", "y", "width", "height"] as const).map((key) => <label key={key} style={{ fontSize: 11, color: "#6d7a73" }}>{key.toUpperCase()}<input type="number" min="0" value={cropBox[key]} onChange={(event) => setCropBox((current) => ({ ...current, [key]: event.target.value }))} style={{ ...fieldStyle, marginTop: 5, padding: 10 }} /></label>)}</div><p style={{ color: "#839087", fontSize: 11 }}>Coordinates use PDF points from the bottom-left. This advanced control does not provide a visual crop selector.</p></div>}
            {action === "merge" && <p style={{ color: "#77857d", fontSize: 12, lineHeight: 1.6 }}>Add two or more PDFs. Files will be combined in the order shown on the left.</p>}
            <button type="button" onClick={() => void run()} disabled={busy || files.length === 0} aria-busy={busy} style={{ width: "100%", padding: "14px 16px", border: 0, borderRadius: 9, background: busy || !files.length ? "#a8b9ae" : "#176b50", color: "#fff", fontWeight: 800, fontSize: 14, cursor: busy || !files.length ? "not-allowed" : "pointer", marginTop: 12 }}>{busy ? "Working on it…" : `Process ${active.title}`}</button>
            {busy && <div role="status" aria-live="polite" style={{ marginTop: 12, padding: "11px 12px", borderRadius: 9, background: "#f1f8f3", border: "1px solid #dcece0" }}><div style={{ display: "flex", alignItems: "center", gap: 9, color: "#176b50", fontSize: 11, fontWeight: 750 }}><span className="workspace-spinner" aria-hidden="true" />{processingStep || "Processing locally…"}</div><div style={{ height: 4, borderRadius: 9, background: "#dcebe0", overflow: "hidden", marginTop: 9 }}><div className="workspace-progress-indeterminate" /></div><p style={{ margin: "7px 0 0", color: "#75847b", fontSize: 10 }}>Keep this tab open while your browser prepares the download.</p></div>}
            {message && <p role="status" aria-live="polite" style={{ margin: "13px 0 0", fontSize: 12, lineHeight: 1.5, color: message.startsWith("Done") ? "#176b50" : "#a44238" }}>{message}</p>}
          </section>
        </div>

        <section style={{ marginTop: 28 }}>
          <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", marginBottom: 13 }}><div><div style={{ fontSize: 10, letterSpacing: 1.4, color: "#176b50", fontWeight: 800 }}>TOOLBOX</div><h2 style={{ fontSize: 21, margin: "5px 0 0" }}>Choose another PDF tool</h2></div><span style={{ fontSize: 11, color: "#829087" }}>7 PDF utilities · 2 image conversions · advanced crop</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 9 }}>
            {tools.map((tool) => <button key={tool.id} type="button" onClick={() => { setAction(tool.id); setMessage(""); if (tool.id !== "merge" && files.length > 1) { setFiles([files[0]]); setPageCounts([pageCounts[0] ?? 0]); } }} style={{ textAlign: "left", background: action === tool.id ? "#edf7f0" : "#fff", border: `1px solid ${action === tool.id ? "#8dbda0" : "#e3eae5"}`, borderRadius: 10, padding: 12, cursor: "pointer", color: "#17211e" }}><span style={{ display: "grid", placeItems: "center", width: 29, height: 29, borderRadius: 8, background: "#e6f2e9", color: "#176b50", fontWeight: 800 }}>{tool.symbol}</span><strong style={{ display: "block", fontSize: 12, marginTop: 9 }}>{tool.title}</strong><span style={{ display: "block", fontSize: 10, lineHeight: 1.45, color: "#7b8981", marginTop: 4 }}>{tool.detail}</span></button>)}
          </div>
        </section>
        <p style={{ color: "#8a968f", fontSize: 11, lineHeight: 1.6, marginTop: 25, textAlign: "center" }}>Toolora processes these operations on your device. Large or complex PDFs may exceed available browser memory. Check important output files before relying on them.</p>
      </div>
      <style jsx>{`.workspace-grid{grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr)}@media(max-width:760px){.workspace-grid{grid-template-columns:1fr!important}}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #a9d5b8;outline-offset:2px}`}</style>
    </main>
  );
}
