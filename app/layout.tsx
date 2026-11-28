import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KRAAI · Recruitment that works like a bank",
  description: "KRAAI keeps candidates' verified records safe like a bank keeps money: CRM for recruiters, an app for candidates, and every verified record stamped on Solana.",
  icons: { icon: "/crow.svg" },
};

export const viewport: Viewport = { themeColor: "#F5F4F0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
