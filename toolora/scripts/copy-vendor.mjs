import { mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const destination = join(root, "public", "vendor");
await mkdir(destination, { recursive: true });

const assets = [
  ["node_modules/pdf-lib/dist/pdf-lib.min.js", "pdf-lib.min.js"],
  ["node_modules/pdfjs-dist/legacy/build/pdf.min.mjs", "pdf.min.mjs"],
  ["node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "pdf.worker.min.mjs"],
];

for (const [source, filename] of assets) {
  const from = join(root, source);
  const to = join(destination, filename);
  await copyFile(from, to);
  process.stdout.write(`Copied ${filename}\n`);
}
