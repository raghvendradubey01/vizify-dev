// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_RESUME_STYLE, type ResumeStyleSettings } from "@/lib/resume/form";
import {
  clearGuestProjects,
  clearGuestModeSession,
  clearCloudSaveFallback,
  createGuestProject,
  getCloudSaveFallback,
  GUEST_PROJECT_LIMIT,
  listGuestProjects,
  persistGuestModeSession,
  persistProjectLocally,
  persistResumeStyle,
  restore,
  restoreGuestModeSession,
  restoreResumeStyle,
  saveGuestProject,
  saveCloudSaveFallback,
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

  it("persists a local save fallback with its theme and photo", () => {
    const photo = "data:image/jpeg;base64,ZmFrZQ==";

    expect(
      persistProjectLocally("resume", "resume csv", "resume css", "resume-ledger", photo),
    ).toBe(true);
    expect(restore()).toMatchObject({
      work: {
        resume: { csv: "resume csv", css: "resume css", themeId: "resume-ledger" },
      },
      photo,
    });
  });

  it("reports when browser storage cannot persist the local fallback", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage is unavailable");
    });

    try {
      expect(persistProjectLocally("resume", "resume csv", "resume css")).toBe(false);
    } finally {
      setItem.mockRestore();
    }
  });

  it("restores and clears a pending cloud save for its project", () => {
    const pending = {
      projectId: "project-1",
      view: "resume" as const,
      csv: "resume csv",
      css: "resume css",
      themeId: "resume-ledger",
      photo: "",
      baseUpdatedAt: "2026-12-17T10:00:00.000Z",
    };

    expect(saveCloudSaveFallback(pending)).toBe(true);
    expect(getCloudSaveFallback("project-1")).toEqual(pending);
    expect(clearCloudSaveFallback("project-1")).toBe(true);
    expect(getCloudSaveFallback("project-1")).toBeNull();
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
