// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ATS_THEME_DEFS } from "@/lib/resume/ats-templates";
import AtsTemplateFilters from "./AtsTemplateFilters";

const themes = ATS_THEME_DEFS.map(({ id, name, category, ats }) => ({
  id,
  name,
  category,
  ats,
}));

describe("ATS template filters", () => {
  it("shows all role templates and filters them by category", () => {
    render(<AtsTemplateFilters themes={themes} photoSet={false} onSelect={vi.fn()} />);
    expect(screen.getByText("Showing 17 of 17 templates")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Engineering" }));

    expect(screen.getByText("Showing 4 of 17 templates")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Software Engineer ATS-friendly" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Company style:")).not.toBeInTheDocument();
  });

  it("shows the photo note and selects the requested template", () => {
    const onSelect = vi.fn();
    render(<AtsTemplateFilters themes={themes} photoSet onSelect={onSelect} />);

    expect(screen.getByText("Photo is ignored in ATS templates.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Software Engineer ATS-friendly" }));
    expect(onSelect).toHaveBeenCalledWith("resume-software-engineer");
  });
});
