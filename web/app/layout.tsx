import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Basely has been retired",
  description: "Basely has been retired. Thank you to everyone who used it.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
