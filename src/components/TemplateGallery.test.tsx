// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getBlueprintThemeId, SHORTLISTED_BLUEPRINTS } from "@/lib/resume/blueprints";
import { RESUME_THEME_DEFS } from "@/lib/resume/resume";
import TemplateGallery from "./TemplateGallery";

vi.mock("@/lib/resume", () => ({
  buildResumeThumbnailDocument: (csv: string, css: string, layout?: string) =>
    `<html><head><style>${css}</style></head><body data-layout="${layout ?? ""}">${csv}<script>vizify:resume-thumbnail-height</script></body></html>`,
}));

const themes = Array.from(new Set(SHORTLISTED_BLUEPRINTS.map(getBlueprintThemeId))).map((id) => ({
  id,
  css: ".resume { color: #111; }",
  ats: RESUME_THEME_DEFS.find((theme) => theme.id === id)?.ats ?? false,
}));

function renderGallery(props: { fullPage?: boolean } = {}) {
  return render(<TemplateGallery {...props} themes={themes} />);
}

describe("TemplateGallery", () => {
  it("shows featured role blueprints and links to the selected editor template", () => {
    renderGallery();

    expect(
      screen.getByRole("heading", { name: "Make it yours from the first line." }),
    ).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Featured roles" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("link", { name: /View all 17 templates/ })).toHaveAttribute(
      "href",
      "/templates",
    );
    expect(screen.getAllByRole("link", { name: /Use template/ })[0]).toHaveAttribute(
      "href",
      "/editor?template=role-software-engineer",
    );
    expect(screen.getByRole("button", { name: "Software Engineer" })).toHaveClass("cursor-pointer");
  });

  it("filters landing cards by role category and previews the selected blueprint", () => {
    renderGallery();

    fireEvent.click(screen.getByRole("button", { name: "Students & Interns" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("heading", { name: "Fresher/Campus" })).toBeInTheDocument();

    const firstCard = screen.getAllByRole("article")[0]!;
    fireEvent.click(within(firstCard).getByRole("button", { name: "Preview" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Fresher/Campus" })).toBeInTheDocument();
    const preview = within(dialog).getByTitle("Resume preview: Fresher/Campus");
    const previewHtml = preview.getAttribute("srcdoc") ?? "";
    expect(previewHtml).toContain("Work Experience");
    expect(previewHtml).toContain("Morgan Lee");
    expect(within(dialog).getByRole("link", { name: /Use this template/ })).toHaveAttribute(
      "href",
      "/editor?template=role-fresher-campus",
    );

    fireEvent.click(within(dialog).getByRole("button", { name: "Close template preview" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the preview when the resume sheet is clicked", () => {
    renderGallery();

    const sheet = screen.getByTitle("Resume preview: Software Engineer");
    expect(sheet).toHaveClass("pointer-events-none");

    fireEvent.click(sheet);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Software Engineer" })).toBeVisible();
    expect(dialog).toHaveClass("template-preview-dialog");
    expect(dialog.parentElement).toHaveClass("template-preview-backdrop");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("searches and filters all 17 role templates by category and skill", () => {
    renderGallery({ fullPage: true });

    expect(screen.getAllByRole("article")).toHaveLength(17);
    expect(screen.getByRole("button", { name: "All templates" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const search = screen.getByRole("searchbox", { name: "Filter templates by role or skill" });
    fireEvent.change(search, { target: { value: "DevOps" } });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "DevOps/SRE" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Engineering" }));
    expect(screen.getAllByRole("article")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "All templates" }));
    fireEvent.change(search, { target: { value: "" } });
    expect(screen.getAllByRole("article")).toHaveLength(17);
    expect(screen.queryByText("Company style:")).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "Google-style" } });
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("shows a real full-page preview for professions added to fill the role gaps", () => {
    renderGallery({ fullPage: true });

    fireEvent.change(screen.getByRole("searchbox", { name: "Filter templates by role or skill" }), {
      target: { value: "Research Student" },
    });

    const preview = screen.getByTitle("Resume preview: Research Student");
    const previewHtml = preview.getAttribute("srcdoc") ?? "";
    expect(previewHtml).toContain("Samira Hassan");
    expect(previewHtml).toContain("Human Systems Lab");
    expect(previewHtml).toContain("vizify:resume-thumbnail-height");
  });

  it("keeps thumbnail sheets the same height when their resume content differs", () => {
    renderGallery({ fullPage: true });

    const firstPreview = screen.getByTitle("Resume preview: Software Engineer");
    if (!(firstPreview instanceof HTMLIFrameElement)) {
      throw new Error("Expected the template preview to be an iframe");
    }
    const firstSheet = firstPreview.parentElement!;
    const fixedHeight = firstSheet.style.height;
    const anotherSheet = screen.getByTitle("Resume preview: Full-Stack Developer").parentElement!;

    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          source: firstPreview.contentWindow,
          data: { type: "vizify:resume-thumbnail-height", height: 1600 },
        }),
      );
    });

    expect(firstSheet.style.height).toBe(fixedHeight);
    expect(anotherSheet.style.height).toBe(fixedHeight);
  });

  it("uses the ATS renderer for role-based previews", () => {
    renderGallery({ fullPage: true });

    fireEvent.change(screen.getByRole("searchbox", { name: "Filter templates by role or skill" }), {
      target: { value: "Data Analyst" },
    });

    const preview = screen.getByTitle("Resume preview: Data Analyst");
    expect(preview.getAttribute("srcdoc")).toContain('data-layout="ats"');
  });

  it("shows a continuous popular-template ticker whose items open previews", () => {
    renderGallery();

    const ticker = screen.getByRole("region", { name: "Popular resume templates" });
    expect(ticker.querySelector(".template-marquee-track")).toBeInTheDocument();
    fireEvent.click(within(ticker).getByRole("button", { name: "Preview Data Analyst" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      within(screen.getByRole("dialog")).getByRole("heading", {
        name: "Data Analyst",
      }),
    ).toBeInTheDocument();
  });
});
