import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Delete Pages from a PDF Online",
  description: "Remove selected pages from a PDF and save the remaining document in your browser with Toolora.",
};

export default function Page() {
  return <ToolLanding
    title="Delete Pages from a PDF"
    description="Remove unwanted pages from a PDF and save the remaining pages as a new document. Your selected PDF is processed locally in your browser."
    action="delete"
    steps={[
      "Choose one PDF file from your device.",
      "Enter the pages to remove, for example 2, 4-6.",
      "Process the document and save the PDF with the remaining pages.",
    ]}
    note="Toolora requires the output to contain at least one page. The current workspace supports PDFs up to 100 MB and 500 combined pages across a batch."
  />;
}
