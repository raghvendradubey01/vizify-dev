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
    "Build a polished resume with guided forms, live preview, themes, and PDF or HTML export. CSV editing is optional.",
  icons: {
    icon: "/images/vizify-logo-mark.png",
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
