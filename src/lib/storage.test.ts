// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_RESUME_STYLE, type ResumeStyleSettings } from "@/lib/resume/form";
import {
  clearGuestProjects,
  clearGuestModeSession,
  createGuestProject,
  GUEST_PROJECT_LIMIT,
  listGuestProjects,
  persistGuestModeSession,
  persistResumeStyle,
  restoreGuestModeSession,
  restoreResumeStyle,
  saveGuestProject,
} from "./storage";

const customStyle: ResumeStyleSettings = {
  accent: "#b5814a",
  typography: "classic",
  textSize: 14,
  textSizeUnit: "pt",
};

describe("browser state persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("keeps guest mode for the session until it is explicitly cleared", () => {
    expect(restoreGuestModeSession()).toBe(false);
    expect(persistGuestModeSession()).toBe(true);
    expect(restoreGuestModeSession()).toBe(true);

    expect(clearGuestModeSession()).toBe(true);
    expect(restoreGuestModeSession()).toBe(false);
  });

  it("allows three local guest projects and rejects a fourth", () => {
    const project = {
      name: "Resume",
      csv: "section,title",
      css: "",
      themeId: null,
      photo: "",
    };

    expect(createGuestProject(project)).not.toBeNull();
    expect(createGuestProject(project)).not.toBeNull();
    expect(createGuestProject(project)).not.toBeNull();
    expect(createGuestProject(project)).toBeNull();
    expect(listGuestProjects()).toHaveLength(GUEST_PROJECT_LIMIT);

    expect(clearGuestProjects()).toBe(true);
    expect(listGuestProjects()).toEqual([]);
  });

  it("updates a guest project without consuming another project slot", () => {
    const created = createGuestProject({
      name: "Resume",
      csv: "original",
      css: "",
      themeId: null,
      photo: "",
    });
    expect(created).not.toBeNull();
    expect(
      saveGuestProject({
        ...created!,
        csv: "updated",
      }),
    ).toBe(true);
    expect(listGuestProjects()).toHaveLength(1);
    expect(listGuestProjects()[0]?.csv).toBe("updated");
  });

  it("restores the draft appearance if the signed-in project has no saved style yet", () => {
    persistResumeStyle("draft", customStyle);

    expect(restoreResumeStyle("project-1")).toEqual({
      ...DEFAULT_RESUME_STYLE,
      ...customStyle,
      headingFont: "Georgia",
      bodyFont: "Georgia",
    });
  });

  it("prefers the project's saved appearance over the draft appearance", () => {
    persistResumeStyle("draft", customStyle);
    persistResumeStyle("project-1", DEFAULT_RESUME_STYLE);

    expect(restoreResumeStyle("project-1")).toEqual(DEFAULT_RESUME_STYLE);
  });

  it("migrates the previous default font size but preserves newly chosen sizes", () => {
    localStorage.setItem(
      "vizify:resume:style:draft",
      JSON.stringify({ ...DEFAULT_RESUME_STYLE, textSize: 11 }),
    );
    expect(restoreResumeStyle("draft").textSize).toBe(12);

    persistResumeStyle("draft", { ...DEFAULT_RESUME_STYLE, textSize: 11 });
    expect(restoreResumeStyle("draft").textSize).toBe(11);
  });

  it("keeps custom accent colors separate for each resume project", () => {
    persistResumeStyle("project-1", { ...DEFAULT_RESUME_STYLE, accent: "#123456" });
    persistResumeStyle("project-2", { ...DEFAULT_RESUME_STYLE, accent: "#abcdef" });

    expect(restoreResumeStyle("project-1").accent).toBe("#123456");
    expect(restoreResumeStyle("project-2").accent).toBe("#abcdef");
  });
});
