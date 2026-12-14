import { GoogleTagManager } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { fraunces, jetbrains, plusJakarta } from "@/lib/fonts";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#000000",
};

export const metadata: Metadata = {
  title: "Vizify — Your career deserves more than a resume",
  description:
    "Minimalist resume studio with live themes, Truth-Lock honest AI job tailoring, ATS readability checks, and instant print-ready PDF export.",
  metadataBase: new URL("https://www.vizify.dev"),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/vizify-logo-mark.png",
  },
  openGraph: {
    type: "website",
    siteName: "Vizify",
    url: "https://www.vizify.dev/",
    title: "Vizify — Your career deserves more than a resume",
    description:
      "Live themes with auto-reflow, Truth-Lock AI tailoring, ATS readability checks, and instant print-ready PDFs. Free in your browser.",
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: "https://www.vizify.dev/og-image.jpg",
        type: "image/jpeg",
        width: 1200,
        height: 630,
        alt: "Vizify — Minimalist AI Resume Studio & Career Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vizify — Your career deserves more than a resume",
    description:
      "Live themes with auto-reflow, Truth-Lock AI tailoring, ATS readability checks, and instant print-ready PDFs.",
    images: [
      {
        url: "https://www.vizify.dev/og-image.jpg",
        alt: "Vizify — Minimalist AI Resume Studio & Career Platform",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col font-sans antialiased">
        <GoogleTagManager gtmId="GTM-K6S7XKXC" />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
