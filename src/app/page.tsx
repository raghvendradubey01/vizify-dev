import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import LaunchPage from "@/components/LaunchPage";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "https://www.vizify.dev/" },
};

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  return <LaunchPage />;
}
