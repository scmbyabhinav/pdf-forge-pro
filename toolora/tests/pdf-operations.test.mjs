import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire, Module } from "node:module";
import { PDFDocument } from "pdf-lib";
import { parsePageRanges } from "../src/engines/pdf/page-ranges.mjs";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const here = path.dirname(fileURLToPath(import.meta.url));
const operationsPath = path.resolve(here, "../src/engines/pdf/operations.ts");
const operationsSource = await readFile(operationsPath, "utf8");
const transpiled = ts.transpileModule(operationsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;
const runtimeModule = new Module(operationsPath);
runtimeModule.filename = operationsPath;
runtimeModule.paths = Module._nodeModulePaths(path.dirname(operationsPath));
const packageRequire = createRequire(operationsPath);
runtimeModule.require = (specifier) => {
  if (specifier === "./page-ranges.mjs") return { parsePageRanges };
  return packageRequire(specifier);
};
runtimeModule._compile(transpiled, operationsPath);
const {
  mergePdfs, extractPdfPages, splitPdf, rotatePdfPages,
  reorderPdfPages, watermarkPdf, addPageNumbers, cropPdfPages,
} = runtimeModule.exports;

async function makePdf(sizes = [[300, 400], [420, 520], [540, 640]]) {
  const pdf = await PDFDocument.create();
  sizes.forEach(([width, height], index) => {
    const page = pdf.addPage([width, height]);
    page.drawText(`Fixture page ${index + 1}`, { x: 20, y: height - 30, size: 12 });
  });
  return pdf.save();
}
async function openPdf(bytes) {
  return PDFDocument.load(bytes, { updateMetadata: false });
}

test("mergePdfs combines files in the supplied order", async () => {
  const first = await makePdf([[300, 400], [320, 420]]);
  const second = await makePdf([[500, 600]]);
  const output = await openPdf(await mergePdfs([first, second]));
  assert.equal(output.getPageCount(), 3);
  assert.equal(output.getPage(0).getWidth(), 300);
  assert.equal(output.getPage(2).getWidth(), 500);
});

test("extractPdfPages outputs only the requested pages", async () => {
  const source = await makePdf();
  const output = await openPdf(await extractPdfPages(source, "1, 3"));
  assert.equal(output.getPageCount(), 2);
  assert.equal(output.getPage(1).getWidth(), 540);
});

test("splitPdf creates one output for each requested page range", async () => {
  const source = await makePdf();
  const outputs = await splitPdf(source, ["1", "2-3"]);
  assert.equal(outputs.length, 2);
  assert.equal((await openPdf(outputs[0])).getPageCount(), 1);
  assert.equal((await openPdf(outputs[1])).getPageCount(), 2);
});

test("rotatePdfPages persists the selected page rotation", async () => {
  const output = await openPdf(await rotatePdfPages(await makePdf([[300, 400]]), "1", 90));
  assert.equal(output.getPage(0).getRotation().angle, 90);
});

test("reorderPdfPages follows the requested page permutation", async () => {
  const output = await openPdf(await reorderPdfPages(await makePdf(), [3, 1, 2]));
  assert.equal(output.getPageCount(), 3);
  assert.deepEqual(
    [output.getPage(0).getWidth(), output.getPage(1).getWidth(), output.getPage(2).getWidth()],
    [540, 300, 420],
  );
});

test("watermarkPdf writes an output that can be reopened", async () => {
  const output = await openPdf(await watermarkPdf(await makePdf(), "1, 3", "TOOLORA TEST"));
  assert.equal(output.getPageCount(), 3);
});

test("addPageNumbers writes an output that can be reopened", async () => {
  const output = await openPdf(await addPageNumbers(await makePdf(), "1-3", 7));
  assert.equal(output.getPageCount(), 3);
});

test("cropPdfPages updates the selected crop box", async () => {
  const output = await openPdf(await cropPdfPages(await makePdf([[600, 800]]), "1", { x: 10, y: 20, width: 300, height: 400 }));
  assert.deepEqual(output.getPage(0).getCropBox(), { x: 10, y: 20, width: 300, height: 400 });
});

test("PDF operations reject invalid selections", async () => {
  await assert.rejects(async () => extractPdfPages(await makePdf(), "1-9"), RangeError);
  await assert.rejects(async () => mergePdfs([await makePdf()]), /at least two/);
});
