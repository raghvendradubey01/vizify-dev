// @vitest-environment jsdom

import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createGuestProject, listGuestProjects } from "@/lib/storage";
import Dashboard from "./Dashboard";

const mocks = vi.hoisted(() => ({
  listProjects: vi.fn(),
  saveProject: vi.fn(),
  user: { id: "signed-in-user", email: "user@example.com", user_metadata: {} },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/app/hooks/useUser", () => ({
  useUser: () => ({ user: mocks.user, loading: false }),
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
  listProjects: mocks.listProjects,
  renameProject: vi.fn(),
  saveProject: mocks.saveProject,
}));

describe("guest project migration", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.listProjects.mockReset().mockResolvedValue([]);
    let id = 0;
    mocks.saveProject.mockReset().mockImplementation(async () => {
      id += 1;
      return {
        id: `cloud-${id}`,
        name: `Resume ${id}`,
        view: "resume",
        themeId: null,
      };
    });
  });

  it("moves all guest projects into the signed-in workspace", async () => {
    for (let index = 0; index < 3; index += 1) {
      createGuestProject({
        name: `Guest resume ${index + 1}`,
        csv: `resume-${index + 1}`,
        css: "",
        themeId: null,
        photo: "",
      });
    }

    render(<Dashboard defaultResumeCss="" defaultResumeThemeId={null} />);

    await waitFor(() => expect(mocks.saveProject).toHaveBeenCalledTimes(3));
    await waitFor(() => expect(listGuestProjects()).toEqual([]));
    expect(
      await screen.findByText("3 guest projects saved to your workspace."),
    ).toBeInTheDocument();
    expect(await screen.findByText(/3\s+projects\s+synced/)).toBeInTheDocument();
  });
});
