import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Toolora — Simple tools for everyday work",
  description: "Free, browser-based PDF and productivity tools. Work with documents in a clear, private and easy-to-use workspace.",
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
