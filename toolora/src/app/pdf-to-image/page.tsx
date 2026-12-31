import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Convert PDF Pages to PNG Images",
  description: "Export selected PDF pages as PNG image files in your browser. Choose page numbers and download crisp page images without uploading the original PDF.",
};

export default function Page() {
  return <ToolLanding
    title={"Convert PDF Pages to PNG Images"}
    description={"Export selected PDF pages as PNG image files in your browser. Choose page numbers and download crisp page images without uploading the original PDF."}
    action="image"
    steps={["Choose a PDF file.","Enter the page numbers or ranges to export, such as 1-3, 5.","Process the file to download a PNG image for each selected page."]}
    note={"PNG export uses browser rendering. Image dimensions and memory use depend on the PDF page size and your device."}
  />;
}
