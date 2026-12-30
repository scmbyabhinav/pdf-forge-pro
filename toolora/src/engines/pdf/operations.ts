import { PDFDocument, degrees } from "pdf-lib";
import { parsePageRanges } from "./page-ranges.mjs";

/** Inputs are processed in the browser. Do not call these from server components. */
export type PdfInput = Blob | ArrayBuffer | Uint8Array;

async function bytesOf(input: PdfInput): Promise<Uint8Array> {
  if (input instanceof Blob) return new Uint8Array(await input.arrayBuffer());
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  return input;
}

async function loadPdf(input: PdfInput): Promise<PDFDocument> {
  return PDFDocument.load(await bytesOf(input), { updateMetadata: false });
}

/** Merge PDFs in the same order as the supplied files. */
export async function mergePdfs(inputs: PdfInput[]): Promise<Uint8Array> {
  if (inputs.length < 2) throw new Error("Choose at least two PDF files to merge.");
  const output = await PDFDocument.create();
  for (const input of inputs) {
    const source = await loadPdf(input);
    const pages = await output.copyPages(source, source.getPageIndices());
    pages.forEach((page) => output.addPage(page));
  }
  return output.save();
}

/** Extract selected pages into one new PDF. Page numbers in the UI are 1-based. */
export async function extractPdfPages(input: PdfInput, selection: string): Promise<Uint8Array> {
  const source = await loadPdf(input);
  const indexes = parsePageRanges(selection, source.getPageCount());
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, indexes);
  pages.forEach((page) => output.addPage(page));
  return output.save();
}

/** Split a PDF into one output document per comma-separated range. */
export async function splitPdf(input: PdfInput, selections: string[]): Promise<Uint8Array[]> {
  if (!selections.length) throw new Error("Add at least one page range to split.");
  const source = await loadPdf(input);
  const outputs: Uint8Array[] = [];
  for (const selection of selections) {
    const indexes = parsePageRanges(selection, source.getPageCount());
    const output = await PDFDocument.create();
    const pages = await output.copyPages(source, indexes);
    pages.forEach((page) => output.addPage(page));
    outputs.push(await output.save());
  }
  return outputs;
}

/** Rotate selected pages by a relative quarter-turn amount (90/180/270). */
export async function rotatePdfPages(input: PdfInput, selection: string, rotation: 90 | 180 | 270): Promise<Uint8Array> {
  const document = await loadPdf(input);
  const indexes = parsePageRanges(selection, document.getPageCount());
  for (const index of indexes) {
    const page = document.getPage(index);
    page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
  }
  return document.save();
}

/** Reorder all pages using a 1-based permutation, e.g. [3, 1, 2]. */
export async function reorderPdfPages(input: PdfInput, pageOrder: number[]): Promise<Uint8Array> {
  const source = await loadPdf(input);
  const pageCount = source.getPageCount();
  if (pageOrder.length !== pageCount || new Set(pageOrder).size !== pageCount ||
      pageOrder.some((page) => !Number.isInteger(page) || page < 1 || page > pageCount)) {
    throw new RangeError(`Provide every page exactly once, using numbers 1-${pageCount}.`);
  }
  const output = await PDFDocument.create();
  const indexes = pageOrder.map((page) => page - 1);
  const pages = await output.copyPages(source, indexes);
  pages.forEach((page) => output.addPage(page));
  return output.save();
}


/** Add a text watermark to selected pages. */
export async function watermarkPdf(input: PdfInput, selection: string, text: string): Promise<Uint8Array> {
  const label = text.trim();
  if (!label) throw new Error("Enter watermark text.");
  const document = await loadPdf(input);
  const indexes = parsePageRanges(selection, document.getPageCount());
  for (const index of indexes) {
    const page = document.getPage(index);
    const { width, height } = page.getSize();
    page.drawText(label, {
      x: width * 0.12,
      y: height * 0.48,
      size: Math.max(18, Math.min(42, width / 14)),
      opacity: 0.22,
      rotate: degrees(35),
    });
  }
  return document.save();
}

/** Add sequential page numbers to selected pages. */
export async function addPageNumbers(input: PdfInput, selection: string, startAt = 1): Promise<Uint8Array> {
  if (!Number.isInteger(startAt) || startAt < 0) throw new RangeError("Starting page number must be a non-negative integer.");
  const document = await loadPdf(input);
  const indexes = parsePageRanges(selection, document.getPageCount());
  indexes.forEach((index, position) => {
    const page = document.getPage(index);
    const { width } = page.getSize();
    const label = String(startAt + position);
    page.drawText(label, { x: width / 2 - label.length * 3, y: 20, size: 10, opacity: 0.85 });
  });
  return document.save();
}

/** Crop selected pages to an explicit PDF-point rectangle from the bottom-left origin. */
export async function cropPdfPages(
  input: PdfInput,
  selection: string,
  box: { x: number; y: number; width: number; height: number },
): Promise<Uint8Array> {
  const values = Object.values(box);
  if (values.some((value) => !Number.isFinite(value)) || box.x < 0 || box.y < 0 || box.width <= 0 || box.height <= 0) {
    throw new RangeError("Crop coordinates must be positive finite values and dimensions must be greater than zero.");
  }
  const document = await loadPdf(input);
  const indexes = parsePageRanges(selection, document.getPageCount());
  for (const index of indexes) {
    const page = document.getPage(index);
    const { width, height } = page.getSize();
    if (box.x + box.width > width || box.y + box.height > height) {
      throw new RangeError(`Crop box exceeds page ${index + 1} bounds (${Math.round(width)} × ${Math.round(height)} pt).`);
    }
    page.setCropBox(box.x, box.y, box.width, box.height);
  }
  return document.save();
}
