"use client";

import { useState } from "react";
import {
  extractPdfPages,
  mergePdfs,
  reorderPdfPages,
  rotatePdfPages,
  splitPdf,
} from "@/engines/pdf/operations";

type Action = "merge" | "extract" | "split" | "rotate" | "reorder" | "watermark" | "numbers" | "crop";

function savePdf(bytes: Uint8Array, filename: string) {
  const copy = new Uint8Array(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function PdfToolsPage() {
  const [action, setAction] = useState<Action>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [selection, setSelection] = useState("1-3");
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [order, setOrder] = useState("3,1,2");\n  const [watermark, setWatermark] = useState("TOOLORA");\n  const [startAt, setStartAt] = useState("1");\n  const [cropBox, setCropBox] = useState({ x: "0", y: "0", width: "500", height: "700" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    setMessage("");
    if (!files.length) {
      setMessage("Choose at least one PDF file first.");
      return;
    }
    setBusy(true);
    try {
      if (action === "merge") {
        if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
        savePdf(await mergePdfs(files), "toolora-merged.pdf");
        setMessage("Your merged PDF is ready.");
      } else {
        if (files.length !== 1) throw new Error("Choose exactly one PDF for this operation.");
        const file = files[0];
        if (action === "extract") {
          savePdf(await extractPdfPages(file, selection), "toolora-extracted.pdf");
          setMessage("Your extracted pages are ready.");
        } else if (action === "split") {
          const outputs = await splitPdf(file, selection.split(";").map((part) => part.trim()).filter(Boolean));
          outputs.forEach((bytes, index) => savePdf(bytes, `toolora-part-${index + 1}.pdf`));
          setMessage(`${outputs.length} PDF part(s) created.`);
        } else if (action === "rotate") {
          savePdf(await rotatePdfPages(file, selection, rotation), "toolora-rotated.pdf");
          setMessage("Your rotated PDF is ready.");
        } else {
          const pageOrder = order.split(",").map((part) => Number(part.trim()));
          savePdf(await reorderPdfPages(file, pageOrder), "toolora-reordered.pdf");
          setMessage("Your reordered PDF is ready.");
        }
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong while processing the PDF.");
    } finally {
      setBusy(false);
    }
  }

  const needsSelection = action !== "merge" && action !== "reorder";

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "48px 22px", color: "#17211e" }}>
      <a href="/" style={{ color: "#287653", textDecoration: "none" }}>← Back to Toolora</a>
      <h1 style={{ fontSize: 38, margin: "22px 0 8px" }}>PDF tools</h1>
      <p style={{ color: "#66736c", lineHeight: 1.6 }}>Merge, split, extract, rotate and reorder PDFs locally in your browser. Your files are not uploaded.</p>

      <section style={{ border: "1px solid #dfe7e1", borderRadius: 14, padding: 24, marginTop: 26, background: "#fff" }}>
        <label style={{ display: "block", fontWeight: 700, marginBottom: 9 }} htmlFor="pdf-action">Choose an operation</label>
        <select id="pdf-action" value={action} onChange={(event) => { setAction(event.target.value as Action); setMessage(""); }} style={{ width: "100%", padding: 12, border: "1px solid #ccd8d0", borderRadius: 8, background: "#fff" }}>
          <option value="merge">Merge PDFs</option>
          <option value="split">Split PDF by ranges</option>
          <option value="extract">Extract selected pages</option>
          <option value="rotate">Rotate selected pages</option>
          <option value="reorder">Reorder all pages</option>\n          <option value="crop">Crop pages</option>\n          <option value="watermark">Add text watermark</option>\n          <option value="numbers">Add page numbers</option>
        </select>

        <label style={{ display: "block", fontWeight: 700, margin: "22px 0 9px" }} htmlFor="pdf-files">Select PDF file(s)</label>
        <input id="pdf-files" type="file" accept="application/pdf,.pdf" multiple={action === "merge"} onChange={(event) => { setFiles(Array.from(event.target.files ?? [])); setMessage(""); }} style={{ display: "block", width: "100%" }} />
        <p style={{ color: "#78857e", fontSize: 12, marginTop: 7 }}>{action === "merge" ? "Select two or more PDF files. Their selected order is preserved." : "Select one PDF file."}</p>

        {needsSelection && <div style={{ marginTop: 20 }}>
          <label htmlFor="page-selection" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>{action === "split" ? "Ranges for separate output files" : "Pages to process"}</label>
          <input id="page-selection" value={selection} onChange={(event) => setSelection(event.target.value)} placeholder={action === "split" ? "1-2; 3-5; 6" : "1-3, 5"} style={{ width: "100%", padding: 12, border: "1px solid #ccd8d0", borderRadius: 8 }} />
          <p style={{ color: "#78857e", fontSize: 12, marginTop: 7 }}>{action === "split" ? "Separate each output range with a semicolon, e.g. 1-2; 3-5; 6." : "Use page numbers and ranges, e.g. 1-3, 5, 8-9."}</p>
        </div>}

        {action === "rotate" && <div style={{ marginTop: 18 }}>
          <label htmlFor="rotation" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Rotation</label>
          <select id="rotation" value={rotation} onChange={(event) => setRotation(Number(event.target.value) as 90 | 180 | 270)} style={{ padding: 11, border: "1px solid #ccd8d0", borderRadius: 8 }}>
            <option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>270° clockwise</option>
          </select>
        </div>}

        {action === "watermark" && <div style={{ marginTop: 18 }}>\n          <label htmlFor="watermark-text" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Watermark text</label>\n          <input id="watermark-text" value={watermark} onChange={(event) => setWatermark(event.target.value)} style={{ width: "100%", padding: 12, border: "1px solid #ccd8d0", borderRadius: 8 }} />\n        </div>}\n        {action === "numbers" && <div style={{ marginTop: 18 }}>\n          <label htmlFor="number-start" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>Start numbering at</label>\n          <input id="number-start" type="number" min="0" value={startAt} onChange={(event) => setStartAt(event.target.value)} style={{ width: 120, padding: 12, border: "1px solid #ccd8d0", borderRadius: 8 }} />\n        </div>}\n        {action === "crop" && <div style={{ marginTop: 18 }}>\n          <p style={{ fontWeight: 700 }}>Crop rectangle (PDF points, origin at bottom-left)</p>\n          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>\n            {(["x", "y", "width", "height"] as const).map((key) => <label key={key} style={{ fontSize: 13 }}>{key.toUpperCase()}<input type="number" min="0" value={cropBox[key]} onChange={(event) => setCropBox((current) => ({ ...current, [key]: event.target.value }))} style={{ display: "block", width: "100%", padding: 10, marginTop: 5, border: "1px solid #ccd8d0", borderRadius: 8 }} /></label>)}\n          </div>\n          <p style={{ color: "#78857e", fontSize: 12 }}>Crop values are in PDF points (72 points = 1 inch). Preview-based visual cropping is a later improvement.</p>\n        </div>}\n        {action === "reorder" && <div style={{ marginTop: 18 }}>
          <label htmlFor="page-order" style={{ display: "block", fontWeight: 700, marginBottom: 8 }}>New page order</label>
          <input id="page-order" value={order} onChange={(event) => setOrder(event.target.value)} placeholder="3, 1, 2" style={{ width: "100%", padding: 12, border: "1px solid #ccd8d0", borderRadius: 8 }} />
          <p style={{ color: "#78857e", fontSize: 12, marginTop: 7 }}>List every page exactly once, in the order you want, e.g. 3, 1, 2.</p>
        </div>}

        <button type="button" disabled={busy} onClick={run} style={{ marginTop: 24, padding: "13px 20px", border: 0, borderRadius: 8, background: busy ? "#9aaba1" : "#287653", color: "#fff", fontWeight: 700, cursor: busy ? "wait" : "pointer" }}>
          {busy ? "Processing…" : "Process PDF"}
        </button>
        {message && <p role="status" aria-live="polite" style={{ marginTop: 16, color: message.includes("ready") || message.includes("created") ? "#287653" : "#a43b35" }}>{message}</p>}
      </section>

      <p style={{ color: "#78857e", fontSize: 12, lineHeight: 1.6, marginTop: 18 }}>Processing happens on this device. Very large or complex PDFs may exceed your browser's available memory. Always verify important output files before relying on them.</p>
    </main>
  );
}
