import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Organize and Reorder PDF Pages",
  description: "Reorder PDF pages or extract selected pages into a new PDF. Use a simple page sequence to create the document you need.",
};

export default function Page() {
  return <ToolLanding
    title={"Organize and Reorder PDF Pages"}
    description={"Reorder PDF pages or extract selected pages into a new PDF. Use a simple page sequence to create the document you need."}
    action="reorder"
    steps={["Choose one PDF file.","Enter every page number exactly once in the required order, such as 3, 1, 2.","Process Reorder and save the new PDF."]}
    note={"The workspace also includes Extract pages for saving a selected subset as a new PDF."}
  />;
}
