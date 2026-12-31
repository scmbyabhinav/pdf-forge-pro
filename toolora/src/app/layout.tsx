import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://toolora-preview.pages.dev"),
  title: {
    default: "Toolora — Free PDF Tools for Everyday Documents",
    template: "%s | Toolora",
  },
  description: "Merge, split, rotate, reorder and watermark PDF files in your browser. Simple document tools with local processing for supported operations.",
  applicationName: "Toolora",
  keywords: ["PDF tools", "merge PDF", "split PDF", "rotate PDF", "watermark PDF", "organize PDF", "browser PDF tools"],
  openGraph: {
    type: "website",
    siteName: "Toolora",
    title: "Toolora — Free PDF Tools for Everyday Documents",
    description: "Simple PDF tools for everyday document work.",
    url: "https://toolora-preview.pages.dev",
  },
  twitter: {
    card: "summary",
    title: "Toolora — Free PDF Tools for Everyday Documents",
    description: "Simple PDF tools for everyday document work.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/toolora.css?v=2" />
        <meta name="theme-color" content="#f7faf8" />
      </head>
      <body>{children}</body>
    </html>
  );
}
