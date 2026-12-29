import { mkdir, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = process.cwd();
const destination = join(root, "public", "vendor");
await mkdir(destination, { recursive: true });

const assets = [
  ["node_modules/pdf-lib/dist/pdf-lib.min.js", "pdf-lib.min.js"],
  ["node_modules/pdfjs-dist/build/pdf.min.js", "pdf.min.js"],
  ["node_modules/pdfjs-dist/build/pdf.worker.min.js", "pdf.worker.min.js"],
];

for (const [source, filename] of assets) {
  const from = join(root, source);
  const to = join(destination, filename);
  await mkdir(dirname(to), { recursive: true });
  await copyFile(from, to);
  process.stdout.write(`Copied ${filename}\n`);
}
