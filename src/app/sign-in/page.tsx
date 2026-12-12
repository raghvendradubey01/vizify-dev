import { Suspense } from "react";
import LaunchPage from "@/components/LaunchPage";
import SignIn from "@/components/SignIn";

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <LaunchPage />
      <Suspense fallback={<SignIn />}>
        <SignInContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SignInContent({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { intent } = await searchParams;

  return <SignIn newProjectIntent={intent === "new-project"} />;
}
