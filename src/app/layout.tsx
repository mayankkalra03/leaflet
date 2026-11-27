import type { Metadata } from "next";
import { Instrument_Serif, Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { RouteScrollToTop } from "@/components/RouteScrollToTop";

// Display serif — editorial headings & book presentation
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

// Reading serif — quotes, notes, document-like text
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

// Interface sans — navigation, controls, labels
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leaflet | Read. Mark. Remember.",
  description: "A quieter digital reading workspace for the books and ideas worth keeping. Highlight, annotate, bookmark, add stickers, and organize your digital library.",
  keywords: ["PDF reader", "digital reading", "book library", "annotations", "highlights", "ebook workspace"],
  openGraph: {
    title: "Leaflet | Personal Digital Reading Workspace",
    description: "Read, annotate, and organize your books in a quiet, editorial digital workspace.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${newsreader.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] font-sans">
        <RouteScrollToTop />
        {children}
      </body>
    </html>
  );
}
