import path from "node:path";
import { readFileSync } from "node:fs";
import { compile } from "sass";
import { RESUME_THEME_DEFS, type ThemeOption } from "../resume";

const themesDir = path.join(process.cwd(), "src", "lib", "resume", "themes");

export function loadResumeThemes(): ThemeOption[] {
  const baseCss = compile(path.join(themesDir, "..", "base.scss")).css;
  const contactLayoutCss = compile(path.join(themesDir, "..", "contact-layout.scss")).css;
  const atsBaseCss = readFileSync(path.join(themesDir, "ats.css"), "utf8");
  return RESUME_THEME_DEFS.map((definition) => {
    if ("cssFile" in definition && definition.cssFile) {
      const { cssFile, atsStyle, ...theme } = definition;
      const atsThemeCss = readFileSync(path.join(themesDir, cssFile), "utf8");
      const atsStyleCss = atsStyle
        ? readFileSync(path.join(themesDir, `ats-${atsStyle}.css`), "utf8")
        : "";
      return { ...theme, css: `${atsBaseCss}\n${atsThemeCss}\n${atsStyleCss}` };
    }

    const { directory, ...theme } = definition;
    if (!directory) throw new Error(`Missing resume theme source for ${theme.id}`);
    const themeContactCss =
      theme.id === "resume-ledger"
        ? compile(path.join(themesDir, directory, "contact-layout.scss")).css
        : "";

    return {
      ...theme,
      css: `${baseCss}\n${compile(path.join(themesDir, directory, "resume.scss")).css}\n${contactLayoutCss}\n${themeContactCss}`,
    };
  });
}
