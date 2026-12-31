import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Add a Watermark to a PDF",
  description: "Place a text watermark on selected PDF pages. Prepare a clearly labelled copy of a document directly in your browser.",
};

export default function Page() {
  return <ToolLanding
    title={"Add a Watermark to a PDF"}
    description={"Place a text watermark on selected PDF pages. Prepare a clearly labelled copy of a document directly in your browser."}
    action="watermark"
    steps={["Choose a PDF file.","Enter the pages to watermark and the watermark text.","Process the PDF and save your watermarked document."]}
    note={"This tool adds a visible text watermark. It does not provide digital rights management or tamper-proof marking."}
  />;
}
