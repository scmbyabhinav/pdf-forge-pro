import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toolora — Documents, simplified",
  description: "A browser-first workspace for PDF, image and productivity tools. Your documents stay on your device during local processing.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
