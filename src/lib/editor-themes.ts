import { cacheLife } from "next/cache";
import { loadResumeThemes } from "@/lib/resume/themes/load";
import { loadThemes } from "@/lib/table/themes/load";

export async function getEditorThemes() {
  "use cache";
  cacheLife("max");

  return {
    themes: loadThemes(),
    resumeThemes: loadResumeThemes(),
  };
}
