import { Suspense } from "react";
import { connection } from "next/server";
import LaunchPage from "@/components/LaunchPage";
import { loadGalleryThemes } from "@/lib/resume/gallery-themes";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();
  return <LaunchPage themes={loadGalleryThemes()} />;
}
