import type { Metadata } from "next";
import { ToolLanding } from "@/components/ToolLanding";

export const metadata: Metadata = {
  title: "Convert JPG and PNG Images to PDF Online",
  description: "Combine JPG and PNG images into a single PDF document in your browser. Arrange images and create a PDF locally with Toolora.",
};

export default function Page() {
  return <ToolLanding
    title="Convert Images to PDF"
    description="Combine JPG and PNG images into one PDF document. Add your images, keep their proportions and create a PDF locally in your browser."
    action="imagePdf"
    steps={[
      "Choose up to 20 JPG or PNG images from your device.",
      "Review the selected images and their order.",
      "Select Process Image to PDF and save the combined PDF.",
    ]}
    note="Each image must be 25 MB or smaller; the combined image size is limited to 100 MB. Large image batches may require substantial browser memory."
  />;
}
