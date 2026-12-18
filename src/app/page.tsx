import { Suspense } from "react";
import { connection } from "next/server";
import LaunchPage from "@/components/LaunchPage";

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
