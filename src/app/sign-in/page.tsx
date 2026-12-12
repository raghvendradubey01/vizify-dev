import { Suspense } from "react";
import LaunchPage from "@/components/LaunchPage";
import SignIn from "@/components/SignIn";

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <LaunchPage />
      <Suspense fallback={<SignInFallback />}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SignInContent({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { intent } = await searchParams;

  return <SignIn newProjectIntent={intent === "new-project"} />;
}

function SignInFallback() {
  return (
    <div
      role="status"
      aria-label="Loading sign-in"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
    >
      <div
        aria-hidden="true"
        className="h-[460px] w-full max-w-[480px] animate-pulse rounded-[18px] border border-[#e2e2e2] bg-white"
      />
    </div>
  );
}
