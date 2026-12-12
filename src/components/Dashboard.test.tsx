// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listProjectsWithQuota } from "@/lib/cloud";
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
  listProjectsWithQuota: vi.fn().mockResolvedValue({ projects: [], projectLimit: 10 }),
  renameProject: vi.fn(),
  saveProject: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(listProjectsWithQuota)
    .mockReset()
    .mockResolvedValue({ projects: [], projectLimit: 10 });
});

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

  it("shows prefetched resumes immediately while refreshing the project list", () => {
    vi.mocked(listProjectsWithQuota).mockReturnValue(new Promise(() => {}));
    const user = { id: "new-user", email: "new@example.com", user_metadata: {} } as User;
    const project = {
      id: "project-1",
      name: "Frontend Resume",
      view: "resume" as const,
      themeId: null,
    };

    render(
      <Dashboard
        defaultResumeCss=""
        defaultResumeThemeId={null}
        mode="panel"
        initialUser={user}
        initialProjects={[project]}
      />,
    );

    expect(screen.getByText("1 saved in your workspace")).toBeVisible();
    expect(screen.getByRole("button", { name: "Frontend Resume" })).toBeVisible();
    expect(screen.queryByLabelText("Loading resumes")).not.toBeInTheDocument();
    expect(listProjectsWithQuota).toHaveBeenCalled();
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
