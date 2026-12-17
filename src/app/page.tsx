import type { Metadata } from "next";
import LaunchPage from "@/components/LaunchPage";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "https://www.vizify.dev/" },
};

export default function Home() {
  return <LaunchPage />;
}
