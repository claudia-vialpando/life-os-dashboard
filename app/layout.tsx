import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Life OS - Mission Control",
  description: "Unified dashboard for Personal, Renjoy, and Luminary Mind Wellness",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-gray-900 text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
