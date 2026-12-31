import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Split PDF Pages Online",
  description: "Split a PDF into separate documents by page ranges. Select the ranges you need and create individual PDF files locally in your browser.",
};

export default function Page() {
  return <ToolLanding
    title={"Split PDF Pages Online"}
    description={"Split a PDF into separate documents by page ranges. Select the ranges you need and create individual PDF files locally in your browser."}
    action="split"
    steps={["Choose one PDF file.","Enter page ranges separated by semicolons, such as 1-2; 3-5; 6.","Process the split and save the resulting PDF files."]}
    note={"Page ranges use 1-based page numbers. Multiple output downloads may depend on your browser's download permissions."}
  />;
}
