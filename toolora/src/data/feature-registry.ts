export type FeatureStatus = "legacy" | "available" | "planned" | "research" | "limited";

export type Tool = {
  slug: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  status: FeatureStatus;
  href?: string;
};

export const tools: Tool[] = [
  { slug: "merge-pdf", name: "Merge PDF", description: "Combine multiple PDF files into one document.", category: "PDF essentials", icon: "merge", status: "available", href: "/merge-pdf/" },
  { slug: "split-pdf", name: "Split PDF", description: "Split a document into separate files by page ranges.", category: "PDF essentials", icon: "split", status: "available", href: "/split-pdf/" },
  { slug: "rotate-pdf", name: "Rotate PDF", description: "Rotate selected pages and save the corrected document.", category: "PDF essentials", icon: "rotate", status: "available", href: "/rotate-pdf/" },
  { slug: "organize-pdf", name: "Organize PDF", description: "Reorder pages or extract selected pages.", category: "PDF essentials", icon: "pages", status: "available", href: "/organize-pdf/" },
  { slug: "delete-pdf-pages", name: "Delete PDF pages", description: "Remove selected pages and save the remaining PDF.", category: "PDF essentials", icon: "trash", status: "available", href: "/delete-pdf-pages/" },
  { slug: "crop-pdf", name: "Crop PDF", description: "Crop selected pages using PDF-point coordinates (no visual crop selector yet).", category: "PDF essentials", icon: "pages", status: "limited", href: "/pdf-tools/?tool=crop" },
  { slug: "compress-pdf", name: "Compress PDF", description: "Reduce file size where the document structure allows it.", category: "PDF essentials", icon: "compress", status: "research" },
  { slug: "watermark-pdf", name: "Watermark PDF", description: "Add a text watermark to selected pages.", category: "PDF essentials", icon: "stamp", status: "available", href: "/watermark-pdf/" },
  { slug: "page-numbers", name: "Page numbers", description: "Add sequential page numbers to selected pages.", category: "PDF essentials", icon: "hash", status: "available", href: "/page-numbers/" },
  { slug: "pdf-editor", name: "Full PDF editor", description: "Advanced editor upgrade underway; basic PDF tools remain available.", category: "Edit & sign", icon: "edit", status: "planned", href: "/pdf-tools/" },
  { slug: "fill-sign", name: "Fill & sign", description: "Advanced form editing is being upgraded and is not currently available.", category: "Edit & sign", icon: "signature", status: "planned" },
  { slug: "redact-pdf", name: "Secure redaction", description: "Permanently remove selected content, with verification.", category: "Security", icon: "shield", status: "research" },
  { slug: "protect-pdf", name: "Protect PDF", description: "Password-protect PDFs with compatible encryption.", category: "Security", icon: "lock", status: "planned" },
  { slug: "pdf-to-image", name: "PDF to image", description: "Export selected PDF pages as PNG images in your browser.", category: "Convert", icon: "image", status: "available", href: "/pdf-to-image/" },
  { slug: "image-to-pdf", name: "Image to PDF", description: "Combine JPG and PNG images into a PDF in your browser.", category: "Convert", icon: "file-image", status: "available", href: "/image-to-pdf/" },
  { slug: "pdf-to-text", name: "PDF to text", description: "Extract selectable text from a PDF.", category: "Convert", icon: "file-text", status: "planned" },
  { slug: "ocr-pdf", name: "OCR PDF", description: "Recognize text in scanned pages using a local engine.", category: "OCR", icon: "scan", status: "research" },
  { slug: "image-tools", name: "Image studio", description: "Resize, crop, convert, compress and watermark images.", category: "Image studio", icon: "image", status: "planned" },
  { slug: "json-tools", name: "JSON formatter", description: "Format, validate and minify JSON in your browser.", category: "Productivity", icon: "braces", status: "planned" },
  { slug: "qr-generator", name: "QR generator", description: "Create QR codes locally from text or links.", category: "Productivity", icon: "qr", status: "planned" },
];

export const categories = ["All tools", ...Array.from(new Set(tools.map((tool) => tool.category)))];
