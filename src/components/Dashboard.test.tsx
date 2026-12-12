// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Dashboard from "./Dashboard";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/app/hooks/useUser", () => ({
  useUser: () => ({
    user: { id: "new-user", email: "new@example.com", user_metadata: {} },
    loading: false,
  }),
}));

vi.mock("@/components/AuthButton", () => ({ default: () => null }));

vi.mock("@/lib/resume", () => ({ buildResumeDocument: vi.fn(() => "") }));

vi.mock("@/lib/project-export", () => ({
  buildProjectExportDocument: vi.fn(() => ""),
  getProjectExportFilename: vi.fn(() => "resume.html"),
}));

vi.mock("@/lib/cloud", () => ({
  deleteProject: vi.fn(),
  duplicateProject: vi.fn(),
  getProject: vi.fn(),
  listProjects: vi.fn().mockResolvedValue([]),
  renameProject: vi.fn(),
  saveProject: vi.fn(),
}));

describe("Dashboard", () => {
  it("renders a narrow quick-switch drawer with workspace navigation", async () => {
    render(
      <Dashboard defaultResumeCss="" defaultResumeThemeId={null} mode="panel" onClose={vi.fn()} />,
    );

    expect(await screen.findByRole("heading", { name: "My resumes" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Close quick switch drawer" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Vizify overview/ })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("opens the new-project dialog when requested by the editor header", async () => {
    render(<Dashboard defaultResumeCss="" defaultResumeThemeId={null} openNewProjectOnLoad />);

    expect(await screen.findByRole("heading", { name: "Start a resume project." })).toBeVisible();
  });

  it("shows a create-project card for a signed-in user with no projects", async () => {
    render(<Dashboard defaultResumeCss="" defaultResumeThemeId={null} />);

    const header = within(screen.getByRole("banner"));
    expect(header.getByRole("link", { name: "Overview" })).toHaveAttribute("href", "/");
    expect(header.queryByText("new", { exact: true })).not.toBeInTheDocument();

    const createProjectCard = await screen.findByRole("button", {
      name: /Create new project/,
    });

    expect(createProjectCard).toHaveTextContent(
      "Start from a profession preset or clone an existing resume for a new role.",
    );

    fireEvent.click(createProjectCard);
    expect(await screen.findByRole("heading", { name: "Start a resume project." })).toBeVisible();
  });
});
