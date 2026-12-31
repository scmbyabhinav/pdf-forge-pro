import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Rotate PDF Pages Online",
  description: "Rotate selected PDF pages by 90, 180 or 270 degrees and save a corrected PDF without uploading the file.",
};

export default function Page() {
  return <ToolLanding
    title={"Rotate PDF Pages Online"}
    description={"Rotate selected PDF pages by 90, 180 or 270 degrees and save a corrected PDF without uploading the file."}
    action="rotate"
    steps={["Choose a PDF file.","Enter the pages to rotate, for example 1-3, 5.","Choose the rotation angle and process the document."]}
    note={""}
  />;
}
