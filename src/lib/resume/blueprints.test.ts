import { describe, expect, it } from "vitest";
import { parseResume } from "./form";
import {
  blueprintToCsv,
  blueprintPreviewToCsv,
  getBlueprintById,
  getBlueprintThemeId,
  SHORTLISTED_BLUEPRINTS,
} from "./blueprints";
import { RESUME_THEME_DEFS } from "./resume";

describe("resume blueprints", () => {
  it("provides 17 unique role-based blueprints without company-specific templates", () => {
    expect(SHORTLISTED_BLUEPRINTS).toHaveLength(17);
    expect(new Set(SHORTLISTED_BLUEPRINTS.map(({ id }) => id)).size).toBe(17);
    expect(getBlueprintById("role-software-engineer")?.title).toBe("Software Engineer");
    expect(getBlueprintById("google-sde-1")).toBeUndefined();
    expect(getBlueprintById("unknown-template")).toBeUndefined();
    expect(
      SHORTLISTED_BLUEPRINTS.every(({ roleTrack }) => !/style \(not official\)/i.test(roleTrack)),
    ).toBe(true);
  });

  it("fills profession-template gaps with real starter data and matching themes", () => {
    const additionalRoles = [
      ["role-research-student", "resume-research-student"],
      ["role-bootcamp-graduate", "resume-bootcamp-graduate"],
      ["role-data-analyst", "resume-data-analyst"],
      ["role-project-manager", "resume-project-manager"],
      ["role-business-analyst", "resume-business-analyst"],
      ["role-finance-accounting", "resume-finance-accounting"],
    ] as const;

    for (const [blueprintId, themeId] of additionalRoles) {
      const blueprint = getBlueprintById(blueprintId);
      expect(blueprint, blueprintId).toBeDefined();
      expect(getBlueprintThemeId(blueprint!), blueprintId).toBe(themeId);
      expect(blueprint!.starterData.fullName, blueprintId).toBeTruthy();
      expect(blueprint!.starterData.experience.length, blueprintId).toBeGreaterThan(0);
    }
  });

  it("converts every blueprint starter into parseable, role-specific resume CSV", () => {
    for (const blueprint of SHORTLISTED_BLUEPRINTS) {
      const resume = parseResume(blueprintToCsv(blueprint));

      expect(resume.profile.name).toBe(blueprint.starterData.fullName);
      expect(resume.profile.title).toBe(blueprint.starterData.headline);
      expect(resume.profile.summary).toBe(blueprint.starterData.profile);
      expect(resume.jobs).toHaveLength(blueprint.starterData.experience.length);
      expect(resume.skills).toEqual(blueprint.starterData.skills);
      expect(resume.projects).toHaveLength(blueprint.starterData.projects.length);
      expect(resume.education).toHaveLength(blueprint.starterData.education.length);
      const expectedCertifications =
        blueprint.starterData.certifications.length +
        blueprint.starterData.customSections
          .filter(({ title }) => /award|certification/i.test(title))
          .reduce((count, { items }) => count + items.length, 0);
      expect(resume.certifications).toHaveLength(expectedCertifications);
    }
  });

  it("keeps complete preview content without changing editor starter data", () => {
    const source = SHORTLISTED_BLUEPRINTS.find(
      ({ starterData }) => starterData.experience.length >= 2,
    )!;
    const blueprint = {
      ...source,
      starterData: {
        ...source.starterData,
        experience: [...source.starterData.experience, source.starterData.experience[0]!],
      },
    };
    const fullJobCount = blueprint.starterData.experience.length;
    const preview = parseResume(blueprintPreviewToCsv(blueprint));

    expect(preview.jobs).toHaveLength(2);
    expect(preview.jobs.every((job) => job.achievements.length <= 3)).toBe(true);
    expect(preview.profile.summary).toBe(blueprint.starterData.profile);
    expect(preview.projects.length).toBeLessThanOrEqual(2);
    expect(preview.skills.length).toBeLessThanOrEqual(12);
    expect(JSON.stringify(preview)).not.toContain("...");
    expect(blueprint.starterData.experience).toHaveLength(fullJobCount);
    expect(parseResume(blueprintToCsv(blueprint)).jobs).toHaveLength(fullJobCount);
  });

  it("chooses the matching profession theme for each role blueprint", () => {
    const expectedProfessions = new Map([
      ["resume-software-engineer", "engineer"],
      ["resume-full-stack-developer", "engineer"],
      ["resume-devops-sre", "engineer"],
      ["resume-mobile-developer", "engineer"],
      ["resume-fresher-campus", "campus"],
      ["resume-internship", "campus"],
      ["resume-research-student", "campus"],
      ["resume-bootcamp-graduate", "campus"],
      ["resume-data-analyst", "analyst"],
      ["resume-data-scientist", "analyst"],
      ["resume-ml-ai-engineer", "engineer"],
      ["resume-data-engineer", "engineer"],
      ["resume-product-manager", "product"],
      ["resume-ui-ux-designer", "product"],
      ["resume-project-manager", "product"],
      ["resume-business-analyst", "analyst"],
      ["resume-finance-accounting", "analyst"],
    ]);
    const availableThemeIds = new Set(RESUME_THEME_DEFS.map(({ id }) => id));
    for (const blueprint of SHORTLISTED_BLUEPRINTS) {
      const themeId = getBlueprintThemeId(blueprint);
      expect(availableThemeIds.has(themeId), blueprint.title).toBe(true);
      expect(themeId).not.toContain("-style");
      expect(blueprint.profession, blueprint.title).toBe(expectedProfessions.get(themeId));
    }
  });

  it("uses a detailed, profession-specific UI/UX sample instead of a sparse generic resume", () => {
    const blueprint = getBlueprintById("role-ui-ux-designer")!;
    const resume = parseResume(blueprintToCsv(blueprint));

    expect(blueprint.themeId).toBe("resume-ui-ux-designer");
    expect(resume.profile.title).toBe("UI/UX Designer");
    expect(resume.jobs).toHaveLength(2);
    expect(resume.projects).toHaveLength(2);
    expect(resume.skills).toEqual(
      expect.arrayContaining(["User research", "Usability testing", "Figma", "WCAG 2.1"]),
    );
  });
});
