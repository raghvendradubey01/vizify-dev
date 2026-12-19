import { getBlueprintThemeId, SHORTLISTED_BLUEPRINTS } from "./blueprints";
import type { ThemeOption } from "./resume";
import { loadResumeThemes } from "./themes/load";

export type GalleryTheme = Pick<ThemeOption, "id" | "css" | "ats">;

export function loadGalleryThemes(): GalleryTheme[] {
  const requiredThemeIds = new Set(SHORTLISTED_BLUEPRINTS.map(getBlueprintThemeId));
  return loadResumeThemes()
    .filter(({ id }) => requiredThemeIds.has(id))
    .map(({ id, css, ats }) => ({ id, css, ats }));
}
