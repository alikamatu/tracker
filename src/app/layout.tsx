import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Foundation",
  description:
    "A quiet, black-and-white place to see today, tick what matters, write a line about how it went, and watch six months of discipline accumulate.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

