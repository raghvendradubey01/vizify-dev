import { connection } from "next/server";
import Playground from "@/components/Playground";
import { getEditorThemes } from "@/lib/editor-themes";
import { loadResumeThemes } from "@/lib/resume/themes/load";
import { loadThemes } from "@/lib/table/themes/load";

// searchParams are read in the Server Component so Playground never needs
// useSearchParams() for guestProject / template — this removes the forced
// <Suspense> SSR skeleton flash on every /editor?guestProject=... refresh.
export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{
    guestProject?: string;
    template?: string;
    p?: string;
    guest?: string;
    profession?: string;
  }>;
}) {
  const { guestProject, template } = await searchParams;

  if (process.env.NODE_ENV === "development") {
    await connection();
    return (
      <Playground
        themes={loadThemes()}
        resumeThemes={loadResumeThemes()}
        initialGuestProjectId={guestProject ?? null}
        initialTemplate={template ?? null}
      />
    );
  }

  const { themes, resumeThemes } = await getEditorThemes();
  return (
    <Playground
      themes={themes}
      resumeThemes={resumeThemes}
      initialGuestProjectId={guestProject ?? null}
      initialTemplate={template ?? null}
    />
  );
}
