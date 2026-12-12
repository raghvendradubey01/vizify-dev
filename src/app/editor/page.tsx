import { Suspense } from "react";
import { connection } from "next/server";
import Playground from "@/components/Playground";
import { getEditorThemes } from "@/lib/editor-themes";
import { loadResumeThemes } from "@/lib/resume/themes/load";
import { loadThemes } from "@/lib/table/themes/load";

export default function EditorPage() {
  return (
    <Suspense>
      <EditorPlayground />
    </Suspense>
  );
}

async function EditorPlayground() {
  if (process.env.NODE_ENV === "development") {
    await connection();
    return <Playground themes={loadThemes()} resumeThemes={loadResumeThemes()} />;
  }

  return <CachedEditorPlayground />;
}

async function CachedEditorPlayground() {
  const { themes, resumeThemes } = await getEditorThemes();
  return <Playground themes={themes} resumeThemes={resumeThemes} />;
}
