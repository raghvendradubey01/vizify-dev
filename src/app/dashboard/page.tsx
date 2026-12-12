import { Suspense } from "react";
import { connection } from "next/server";
import Dashboard from "@/components/Dashboard";
import { DEFAULT_RESUME_THEME_ID } from "@/lib/resume/resume";
import { loadResumeThemes } from "@/lib/resume/themes/load";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <main aria-busy="true" className="min-h-dvh bg-white">
          <header className="h-16 bg-black" aria-hidden="true" />
          <section className="mx-auto max-w-[1200px] px-[20px] py-[40px] sm:px-[40px] sm:py-[44px]">
            <div className="h-10 w-64 animate-pulse rounded bg-[#e2e2e2]" aria-hidden="true" />
            <div className="mt-10 grid gap-[16px] sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[240px] animate-pulse rounded-[12px] border border-[#e2e2e2] bg-white"
                  aria-hidden="true"
                />
              ))}
            </div>
          </section>
        </main>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  await connection();
  const { newProject } = await searchParams;
  const resumeTheme = loadResumeThemes().find((theme) => theme.id === DEFAULT_RESUME_THEME_ID);

  return (
    <Dashboard
      defaultResumeCss={resumeTheme?.css ?? ""}
      defaultResumeThemeId={resumeTheme?.id ?? null}
      openNewProjectOnLoad={newProject === "1"}
    />
  );
}
