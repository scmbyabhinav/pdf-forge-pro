import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Add Page Numbers to a PDF",
  description: "Add sequential page numbers to selected pages of a PDF. Choose the starting number and create a numbered copy in your browser.",
};

export default function Page() {
  return <ToolLanding
    title={"Add Page Numbers to a PDF"}
    description={"Add sequential page numbers to selected pages of a PDF. Choose the starting number and create a numbered copy in your browser."}
    action="numbers"
    steps={["Choose a PDF file.","Enter the pages to number and the starting number.","Process the file and save the numbered PDF."]}
    note={""}
  />;
}
