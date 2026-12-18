import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Logo from "@/components/Logo";
import TemplateGallery from "@/components/TemplateGallery";
import { loadGalleryThemes } from "@/lib/resume/gallery-themes";

export const metadata: Metadata = {
  title: "ATS-Friendly Resume Templates",
  description:
    "Browse free ATS-safe resume themes and preview them in Vizify's resume builder.",
  alternates: { canonical: "/templates" },
  openGraph: { url: "https://www.vizify.dev/templates" },
};

export default function TemplatesPage() {
  return (
    <main className="min-h-screen bg-sunken">
      <header className="flex h-[64px] items-center border-b border-line bg-surface px-[24px] sm:px-[40px]">
        <Link href="/" aria-label="Vizify home">
          <Logo />
        </Link>
      </header>
      <Suspense fallback={null}>
        <TemplatesGallery />
      </Suspense>
    </main>
  );
}

async function TemplatesGallery() {
  await connection();
  return <TemplateGallery fullPage themes={loadGalleryThemes()} />;
}