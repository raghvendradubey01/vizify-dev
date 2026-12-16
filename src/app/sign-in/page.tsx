import { Suspense } from "react";
import { connection } from "next/server";
import LaunchPage from "@/components/LaunchPage";
import SignIn from "@/components/SignIn";
import { loadGalleryThemes } from "@/lib/resume/gallery-themes";

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <Suspense fallback={null}>
        <LaunchPageContent />
      </Suspense>
      <Suspense fallback={<SignIn />}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function LaunchPageContent() {
  await connection();
  return <LaunchPage themes={loadGalleryThemes()} />;
}

async function SignInContent({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { intent, error, reason } = await searchParams;

  return (
    <SignIn
      newProjectIntent={intent === "new-project"}
      initialErrorCode={typeof error === "string" ? error : undefined}
      reason={typeof reason === "string" ? reason : undefined}
    />
  );
}
