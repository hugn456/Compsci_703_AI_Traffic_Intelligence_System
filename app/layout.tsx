import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "AI Traffic Intelligence System | Quy Nhon",
  description: "A Next.js prototype website for an AI traffic intelligence system for Quy Nhon City.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Sidebar />
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
