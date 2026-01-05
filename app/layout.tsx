import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "TOEFLWrite - AI-Powered TOEFL Essay Checker",
  description:
    "Get instant AI-powered feedback on your TOEFL essays. Improve your writing score with detailed analysis based on official TOEFL scoring criteria.",
  keywords: [
    "TOEFL",
    "essay checker",
    "writing",
    "AI",
    "English test",
    "TOEFL preparation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
