import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Merge PDF Files Online",
  description: "Combine multiple PDF files into one document in your browser. Arrange files in order and create a single PDF with Toolora.",
};

export default function Page() {
  return <ToolLanding
    title={"Merge PDF Files Online"}
    description={"Combine multiple PDF files into one document in your browser. Arrange files in order and create a single PDF with Toolora."}
    action="merge"
    steps={["Choose two or more PDF files from your device.","Arrange the files in the order you want them combined.","Select Process Merge and save the merged PDF."]}
    note={"The current workspace allows up to 10 PDF files per merge and applies a 100 MB limit to each file."}
  />;
}
