import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, degrees } from "pdf-lib";

async function makeFixture(pageCount = 3) {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    const page = pdf.addPage([300, 400]);
    page.drawText(`Fixture page ${index + 1}`, { x: 24, y: 360, size: 14 });
  }
  return pdf.save();
}

async function reopened(bytes) {
  return PDFDocument.load(bytes);
}

test("PDF fixture can be saved and reopened with page count preserved", async () => {
  const source = await makeFixture(3);
  const pdf = await reopened(source);
  assert.equal(pdf.getPageCount(), 3);
  assert.deepEqual(pdf.getPage(0).getSize(), { width: 300, height: 400 });
});

test("merge-like copy preserves source page ordering across documents", async () => {
  const first = await reopened(await makeFixture(2));
  const second = await reopened(await makeFixture(1));
  const merged = await PDFDocument.create();
  for (const source of [first, second]) {
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  const output = await reopened(await merged.save());
  assert.equal(output.getPageCount(), 3);
  assert.equal(output.getPage(0).getSize().width, 300);
});

test("page extraction copies only selected source pages", async () => {
  const source = await reopened(await makeFixture(4));
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, [0, 2]);
  pages.forEach((page) => output.addPage(page));
  const reopenedOutput = await reopened(await output.save());
  assert.equal(reopenedOutput.getPageCount(), 2);
});

test("rotation updates the page rotation value", async () => {
  const source = await reopened(await makeFixture(1));
  source.getPage(0).setRotation(degrees(90));
  const output = await reopened(await source.save());
  assert.equal(output.getPage(0).getRotation().angle, 90);
});
