import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "./page";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/components/Dashboard", () => ({ default: vi.fn(() => null) }));
vi.mock("@/lib/project-server", () => ({ listProjectsForUser: vi.fn() }));
vi.mock("@/lib/resume/resume", () => ({ DEFAULT_RESUME_THEME_ID: "ledger" }));
vi.mock("@/lib/resume/themes/load", () => ({ loadResumeThemes: vi.fn(() => []) }));
vi.mock("@/lib/session", () => ({ currentUser: mocks.currentUser }));

describe("dashboard route", () => {
  beforeEach(() => {
    mocks.currentUser.mockReset();
    mocks.redirect.mockClear();
  });

  it("sends signed-out visitors to sign-in", async () => {
    mocks.currentUser.mockResolvedValue(null);

    await expect(
      DashboardPage({
        params: Promise.resolve({}),
        searchParams: Promise.resolve({ newProject: undefined }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/sign-in?next=%2Fdashboard&reason=sign_in_required");

    expect(mocks.redirect).toHaveBeenCalledWith(
      "/sign-in?next=%2Fdashboard&reason=sign_in_required",
    );
  });
});
