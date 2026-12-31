import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";

test("multi-output ZIP packages separate PDF files and preserves their bytes", async () => {
  const zip = new JSZip();
  zip.file("toolora-part-1.pdf", new Uint8Array([37, 80, 68, 70, 45, 49]));
  zip.file("toolora-part-2.pdf", new Uint8Array([37, 80, 68, 70, 45, 50]));
  const archive = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  const reopened = await JSZip.loadAsync(archive);
  const first = await reopened.file("toolora-part-1.pdf").async("uint8array");
  const second = await reopened.file("toolora-part-2.pdf").async("uint8array");
  assert.deepEqual([...first], [37, 80, 68, 70, 45, 49]);
  assert.deepEqual([...second], [37, 80, 68, 70, 45, 50]);
});

test("multi-output ZIP can include PNG blobs without changing file contents", async () => {
  const zip = new JSZip();
  const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  zip.file("toolora-page-1.png", png);
  const archive = await zip.generateAsync({ type: "uint8array" });
  const reopened = await JSZip.loadAsync(archive);
  const extracted = await reopened.file("toolora-page-1.png").async("uint8array");
  assert.deepEqual([...extracted], [...png]);
});
