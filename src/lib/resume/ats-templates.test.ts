import { describe, expect, it } from "vitest";
import { parseCsv } from "../csv-parser";
import { ATS_THEME_DEFS } from "./ats-templates";
import { parseResume } from "./form";
import { loadResumeThemes } from "./themes/load";

describe("ATS template registry", () => {
  it("registers only role-based templates with unique IDs and valid samples", () => {
    expect(ATS_THEME_DEFS).toHaveLength(17);
    expect(new Set(ATS_THEME_DEFS.map(({ id }) => id)).size).toBe(17);
    expect(
      ATS_THEME_DEFS.every(
        ({ ats, category, sample }) =>
          ats === true &&
          Boolean(category) &&
          sample?.startsWith("section,title,subtitle,date,details"),
      ),
    ).toBe(true);
    for (const theme of ATS_THEME_DEFS) {
      const parsed = parseResume(theme.sample!);
      expect(parsed.profile.name, theme.name).toBeTruthy();
      expect(parsed.profile.email, theme.name).toMatch(/@/);
      expect(parsed.profile.phone, theme.name).toMatch(/\d/);
    }
    expect(ATS_THEME_DEFS.map(({ name }) => name)).toContain("Finance/Accounting");
    expect(
      ATS_THEME_DEFS.every(({ id, name }) => !id.includes("-style") && !/style/i.test(name)),
    ).toBe(true);
  });

  it("uses the requested order and grouped skills in relevant starter samples", () => {
    const sampleRows = (id: string) =>
      parseCsv(ATS_THEME_DEFS.find((theme) => theme.id === id)!.sample!);
    const sectionNames = (id: string) =>
      sampleRows(id)
        .slice(1)
        .map(([section]) => section);
    const campusSections = sectionNames("resume-fresher-campus");

    expect(campusSections.indexOf("Education")).toBeLessThan(campusSections.indexOf("Experience"));
    expect(
      sampleRows("resume-data-analyst").filter(([section, title]) => section === "Skills" && title),
    ).toHaveLength(3);
  });

  it("matches each starter profile to its role and core professional skills", () => {
    const expectedProfiles: Record<string, { title: RegExp; skill: string }> = {
      "resume-software-engineer": { title: /software engineer/i, skill: "Distributed systems" },
      "resume-full-stack-developer": { title: /full-stack developer/i, skill: "GraphQL" },
      "resume-devops-sre": { title: /site reliability engineer/i, skill: "Kubernetes" },
      "resume-mobile-developer": { title: /mobile developer/i, skill: "Swift" },
      "resume-fresher-campus": { title: /computer science graduate/i, skill: "Data structures" },
      "resume-internship": { title: /software engineering intern/i, skill: "Python" },
      "resume-research-student": { title: /research student/i, skill: "Qualitative research" },
      "resume-bootcamp-graduate": { title: /junior web developer/i, skill: "React" },
      "resume-data-analyst": { title: /data analyst/i, skill: "Tableau" },
      "resume-data-scientist": { title: /data scientist/i, skill: "PyTorch" },
      "resume-ml-ai-engineer": { title: /machine learning engineer/i, skill: "Transformers" },
      "resume-data-engineer": { title: /data engineer/i, skill: "Spark" },
      "resume-product-manager": { title: /product manager/i, skill: "Roadmapping" },
      "resume-ui-ux-designer": { title: /ui\/ux designer/i, skill: "Figma" },
      "resume-project-manager": { title: /project manager/i, skill: "Risk management" },
      "resume-business-analyst": { title: /business analyst/i, skill: "Power BI" },
      "resume-finance-accounting": { title: /financial analyst/i, skill: "Financial modeling" },
    };

    for (const theme of ATS_THEME_DEFS) {
      const expected = expectedProfiles[theme.id];
      const resume = parseResume(theme.sample!);

      expect(expected, theme.id).toBeDefined();
      expect(resume.profile.title, theme.id).toMatch(expected!.title);
      expect(resume.skills, theme.id).toContain(expected!.skill);
      expect(resume.jobs.length, theme.id).toBeGreaterThan(0);
      expect(
        resume.jobs.every((job) => job.achievements.length >= 2),
        theme.id,
      ).toBe(true);
      expect(resume.projects.length, theme.id).toBeGreaterThanOrEqual(2);
      expect(resume.skills.length, theme.id).toBeGreaterThanOrEqual(8);
    }
  });

  it("gives the UI/UX template detailed portfolio content and a distinct accessible visual style", () => {
    const theme = ATS_THEME_DEFS.find(({ id }) => id === "resume-ui-ux-designer")!;
    const resume = parseResume(theme.sample!);
    const loadedTheme = loadResumeThemes().find(({ id }) => id === theme.id)!;

    expect(resume.profile.title).toBe("UI/UX Designer");
    expect(resume.jobs).toHaveLength(2);
    expect(resume.projects).toHaveLength(2);
    expect(resume.skills).toEqual(
      expect.arrayContaining(["User research", "Usability testing", "Figma", "WCAG 2.1"]),
    );
    expect(loadedTheme.css).toContain('font-family: Inter, "Segoe UI", Arial, sans-serif');
    expect(loadedTheme.css).toContain("text-transform: uppercase");
  });
});
