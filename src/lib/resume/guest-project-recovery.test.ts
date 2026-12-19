// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { createGuestProject, getGuestProject } from "@/lib/storage";
import { parseResume } from "./form";
import { loadGuestResumeProject } from "./guest-project-recovery";

beforeEach(() => {
  localStorage.clear();
});

describe("guest resume recovery", () => {
  it("restores the matching profession template for an empty wizard draft", () => {
    const project = createGuestProject({
      name: "Data Analyst Resume",
      csv: "section,title,subtitle,date,details\n",
      css: "",
      themeId: "resume-plain",
      photo: "",
    });
    expect(project).not.toBeNull();

    const recovered = loadGuestResumeProject(project!.id);

    expect(recovered?.project.csv).toContain("Stripe");
    expect(parseResume(recovered!.project.csv).jobs.length).toBeGreaterThan(0);
    expect(recovered?.style.accent).toBe("#2b5b9e");
    expect(getGuestProject(project!.id)?.csv).toContain("Stripe");
    expect(recovered?.recoveryError).toBe("");
  });

  it("uses the default profession template for an empty generic wizard draft", () => {
    const project = createGuestProject({
      name: "My Resume",
      csv: "section,title,subtitle,date,details\n",
      css: "",
      themeId: "resume-plain",
      photo: "",
    });
    expect(project).not.toBeNull();

    const recovered = loadGuestResumeProject(project!.id);

    expect(recovered?.project.csv).toContain("Alex Morgan");
    expect(parseResume(recovered!.project.csv).jobs.length).toBeGreaterThan(0);
  });

  it("leaves empty projects with unrelated names unchanged", () => {
    const project = createGuestProject({
      name: "Custom Draft",
      csv: "section,title,subtitle,date,details\n",
      css: "",
      themeId: "resume-plain",
      photo: "",
    });
    expect(project).not.toBeNull();

    const recovered = loadGuestResumeProject(project!.id);

    expect(recovered?.project.csv).toBe("section,title,subtitle,date,details\n");
    expect(recovered?.recoveryError).toBe("");
  });
});
